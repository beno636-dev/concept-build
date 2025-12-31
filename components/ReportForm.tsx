"use client";

import { useState, useRef, useEffect } from 'react';
import { Project, Report } from '../types';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { StatusSection, StatusData } from './StatusSection';
import { ChecklistSection } from './ChecklistSection';
import { PhotoGrid, PhotoItem } from './PhotoGrid';
import { generateReportPDF } from '../lib/pdf';
import { ReportPreview } from './ReportPreview';
import { formatDate, resizeImage } from '../lib/utils'; // Ensure utils is created

interface Props {
    project: Project;
}

export function ReportForm({ project }: Props) {
    const [isClient, setIsClient] = useState(false);

    // State for Status (Issue Tracking Structure)
    const [statusData, setStatusData] = useState<StatusData>(() => {
        const initial: any = {};
        ['Programme', 'Procurement', 'Client Led Scope Changes', 'Design & Scope', 'Health & Safety', 'Quality & Compliance'].forEach(
            c => initial[c] = {
                status: 'green',
                comment: '',
                issues: [] // Array of Issue objects
            }
        );
        return initial;
    });

    const [checklistItems, setChecklistItems] = useState([
        { id: '1', text: 'Site Secure', isChecked: false },
        { id: '2', text: 'Signage Up', isChecked: false },
        { id: '3', text: 'PPE Worn', isChecked: false },
    ]);

    // Initialize with today's date
    const [reportDate, setReportDate] = useState<string>(new Date().toISOString().split('T')[0]);

    const [photos, setPhotos] = useState<PhotoItem[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [savedReportId, setSavedReportId] = useState<string | null>(null);
    const [historyReports, setHistoryReports] = useState<any[]>([]);
    const reportRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsClient(true);
        loadLastReport();
        loadReportHistory();
    }, [project.id]);

    const loadLastReport = async () => {
        try {
            const res = await fetch(`/api/projects/${project.id}/latest`);
            if (res.ok) {
                const data = await res.json();
                const report = data.lastReport || data.activeReport;

                if (report) {
                    if (report.status) setStatusData(report.status);
                    if (report.checklist) setChecklistItems(report.checklist);
                    if (report.photos) setPhotos(report.photos);
                    if (report.id) setSavedReportId(report.id);
                    if (report.date) setReportDate(new Date(report.date).toISOString().split('T')[0]);
                } else {
                    // Reset if no report (optional, or keep defaults)
                }

                if (data.openIssues && data.openIssues.length > 0) {
                    // Merge open issues
                    setStatusData(prev => {
                        const next = { ...prev };
                        data.openIssues.forEach((issue: any) => {
                            const cat = issue.category || 'General';
                            if (next[cat]) {
                                const exists = next[cat].issues.some((i: any) => i.description === issue.description);
                                if (!exists) {
                                    next[cat] = {
                                        ...next[cat],
                                        issues: [...next[cat].issues, {
                                            id: issue.id,
                                            type: issue.type,
                                            description: issue.description,
                                            date: issue.date,
                                            isResolved: issue.isResolved
                                        }]
                                    };
                                }
                            }
                        });
                        return next;
                    });
                }
            }
        } catch (e) {
            console.error("Failed to load last report", e);
        }
    };

    const loadReportHistory = async () => {
        try {
            const res = await fetch(`/api/projects/${project.id}/reports`);
            if (res.ok) {
                const data = await res.json();
                if (data.reports) {
                    setHistoryReports(data.reports);
                }
            }
        } catch (e) {
            console.error("Failed to load history", e);
        }
    };

    const handleDeleteReport = async (reportId: string) => {
        if (!confirm("Are you sure you want to delete this report? This cannot be undone.")) return;

        try {
            const res = await fetch(`/api/reports/${reportId}`, { method: 'DELETE' });
            if (res.ok) {
                loadReportHistory(); // Refresh list
                // If we deleted the "saved" report, clear that state? Optional
                if (savedReportId === reportId) {
                    setSavedReportId(null);
                }
            } else {
                alert("Failed to delete report");
            }
        } catch (e) {
            console.error("Delete error", e);
            alert("Error deleting report");
        }
    };

    const validateStatusComments = () => {
        const missingComments = Object.entries(statusData)
            .filter(([_, item]) => (item.status === 'amber' || item.status === 'red') && !item.comment.trim())
            .map(([category]) => category);

        if (missingComments.length > 0) {
            alert(`Please provide a comment for the following categories: ${missingComments.join(', ')}`);
            return false;
        }
        return true;
    };

    const handleSave = async (generatePdf = false) => {
        if (!validateStatusComments()) return;

        setIsSaving(true);
        try {
            // Process photos to ensure they are Base64 for the server to save
            const processedPhotos = await Promise.all(photos.map(async (p) => {
                if (p.file) {
                    // It's a new file (blob URL currently), so we need to convert to Base64
                    const base64 = await resizeImage(p.file);
                    return {
                        ...p,
                        url: base64, // Send Base64 to server
                        file: undefined // Don't send file object
                    };
                }
                return p;
            }));

            const res = await fetch('/api/reports', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    projectId: project.id,
                    pmCompletion: project.pmCompletion,
                    status: statusData,
                    checklist: checklistItems,
                    photos: processedPhotos, // Send processed photos
                    date: new Date(reportDate).toISOString()
                })
            });

            const data = await res.json();
            if (data.success && data.reportId) {
                setSavedReportId(data.reportId);
            }

            if (generatePdf) {
                generateReportPDF(project, statusData, checklistItems, photos, reportDate);
            } else {
                alert("Report saved successfully!");
            }
        } catch (e) {
            console.error(e);
            alert("Failed to save report.");
        } finally {
            setIsSaving(false);
            setIsGenerating(false);
        }
    };

    const [emailResult, setEmailResult] = useState<{ subject: string, body: string } | null>(null);

    const handleAIEmail = async () => {
        if (!savedReportId) {
            alert("Please save the report first to generate a client link.");
            return;
        }

        setIsGenerating(true);
        try {
            const reportLink = `${window.location.origin}/client/${project.id}/report/${savedReportId}`;

            const res = await fetch('/api/ai/email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    project,
                    status: statusData,
                    checklist: checklistItems,
                    photos,
                    date: reportDate,
                    reportLink
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to generate email");
            }

            setEmailResult({ subject: data.subject, body: data.body });

        } catch (e: any) {
            console.error("Email Gen Error:", e);
            alert(`Failed to generate email: ${e.message}`);
        } finally {
            setIsGenerating(false);
        }
    };

    const confirmEmailAction = async () => {
        if (!emailResult) return;

        try {
            // Synchronous copy since it's in a direct click handler
            await navigator.clipboard.writeText(emailResult.body);

            // Open Mailto
            const mailtoLink = `mailto:?subject=${encodeURIComponent(emailResult.subject)}&body=${encodeURIComponent(emailResult.body)}`;
            window.location.href = mailtoLink;

            setEmailResult(null); // Close modal
        } catch (e) {
            console.error("Clipboard Error:", e);
            alert("Failed to copy to clipboard. Please copy manually.");
        }
    };

    const handleGeneratePDF = () => {
        setIsGenerating(true);
        handleSave(true);
    };

    const handlePrint = () => {
        window.print();
    };

    if (!isClient) return null;

    return (
        <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-12">

            {/* EDIT FORM SECTION */}
            <div className="space-y-8 print:hidden">
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <header className="mb-8">
                        <div className="flex justify-between items-start">
                            <div>
                                <h1 className="text-3xl font-extrabold text-concept-black mb-2">Weekly Project Update</h1>
                                <p className="text-gray-500 font-medium">{project.name}</p>
                            </div>
                            {project.mondayItemId && (
                                <div className="flex gap-2">
                                    {savedReportId && (
                                        <Button variant="secondary" size="sm" onClick={handleAIEmail}>
                                            Email Report
                                        </Button>
                                    )}
                                    <a
                                        href={`https://concept-ci.monday.com/boards/${process.env.NEXT_PUBLIC_MONDAY_BOARD_ID || '1475426541'}/pulses/${project.mondayItemId}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Button variant="outline" size="sm">
                                            View on Monday
                                        </Button>
                                    </a>
                                    <a
                                        href={`/client/${project.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <Button variant="outline" size="sm">
                                            View Client Portal
                                        </Button>
                                    </a>
                                </div>
                            )}
                        </div>

                        {/* Header Stats */}
                        <div className="mt-6 p-4 bg-concept-cream rounded-lg border border-concept-gold/20 flex justify-between items-center">
                            <div>
                                <span className="text-sm font-bold text-concept-black uppercase tracking-wider">Project Progress</span>
                                <div className="text-3xl font-extrabold text-concept-gold">{project.pmCompletion}%</div>
                            </div>
                            <div className="text-right">
                                <span className="text-sm font-bold text-concept-black uppercase tracking-wider">Report Week</span>
                                {/* <div className="text-xl font-bold text-concept-black">{formatDate(new Date().toISOString())}</div> */}
                                <Input
                                    type="date"
                                    value={reportDate}
                                    onChange={(e) => setReportDate(e.target.value)}
                                    className="text-right font-bold text-concept-black border-none bg-transparent p-0 h-auto text-xl focus:ring-0 w-40"
                                />
                            </div>
                        </div>
                    </header>

                    <div className="space-y-8">
                        {/* Status Section */}
                        <StatusSection data={statusData} onChange={setStatusData} />

                        {/* Checklist */}
                        <ChecklistSection items={checklistItems} onChange={setChecklistItems} />

                        {/* Photos */}
                        <PhotoGrid photos={photos} onChange={setPhotos} />
                    </div>

                    {/* Actions */}
                    <div className="sticky bottom-4 bg-white/90 backdrop-blur p-4 border-t border-gray-100 mt-8 flex gap-4 z-10 w-full rounded-xl shadow-lg border-b">
                        <Button
                            onClick={() => handleSave(false)}
                            className="flex-1 bg-concept-gold text-white hover:bg-yellow-600 font-bold border-none"
                            disabled={isSaving}
                        >
                            {isSaving ? 'Saving...' : 'Save Report'}
                        </Button>
                        <Button
                            onClick={handleGeneratePDF}
                            className="flex-1 bg-concept-gold text-white hover:bg-yellow-600"
                            disabled={isGenerating || isSaving}
                        >
                            {isGenerating ? 'Generating...' : 'Save & Download PDF'}
                        </Button>
                        <Button onClick={handleAIEmail} className="flex-1 bg-concept-black text-white hover:bg-gray-800" disabled={isGenerating}>
                            {isGenerating ? 'Drafting Email...' : 'Email Client Report'}
                        </Button>
                    </div>
                </div>

                {/* Email Draft Modal */}
                {emailResult && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full p-6 space-y-4">
                            <h3 className="text-xl font-bold text-concept-black">Email Draft Ready</h3>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Subject</label>
                                <div className="p-3 bg-gray-50 rounded border border-gray-200 text-sm font-medium">
                                    {emailResult.subject}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase">Body Preview</label>
                                <div className="p-3 bg-gray-50 rounded border border-gray-200 text-sm whitespace-pre-wrap max-h-60 overflow-y-auto">
                                    {emailResult.body}
                                </div>
                            </div>

                            <div className="flex gap-4 pt-2">
                                <Button onClick={() => setEmailResult(null)} variant="outline" className="flex-1">
                                    Cancel
                                </Button>
                                <Button onClick={confirmEmailAction} className="flex-1 bg-green-600 hover:bg-green-700 text-white">
                                    Copy & Open Mail App
                                </Button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Report History */}
                <div className="mt-12 pt-8 border-t border-gray-200 print:hidden">
                    <h3 className="text-xl font-bold text-concept-black mb-4">Report History</h3>
                    <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
                        <table className="w-full text-sm text-left">
                            <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-200">
                                <tr>
                                    <th className="px-4 py-3">Week Ending</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Completion</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {historyReports.length === 0 ? (
                                    <tr>
                                        <td colSpan={4} className="px-4 py-8 text-center text-gray-500">
                                            No reports found.
                                        </td>
                                    </tr>
                                ) : (
                                    historyReports.map((report: any) => (
                                        <tr key={report.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                                            <td className="px-4 py-3 font-medium">
                                                {new Date(report.weekEnding).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                {report.overallStatus}
                                            </td>
                                            <td className="px-4 py-3">
                                                {report.pmCompletion}%
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <button
                                                    onClick={() => handleDeleteReport(report.id)}
                                                    className="text-red-600 hover:text-red-800 font-medium text-xs border border-red-200 hover:bg-red-50 px-3 py-1 rounded transition-colors"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* LIVE PREVIEW SECTION (Stacked Below) */}
            <div className="print:w-full">
                <div className="bg-gray-800 text-white text-xs px-4 py-2 rounded-t-lg font-bold uppercase tracking-wider flex justify-between items-center print:hidden">
                    <span>Live Preview</span>
                    <span>A4 Print Layout</span>
                </div>
                <div id="report-preview" className="shadow-2xl print:shadow-none border border-gray-200">
                    <ReportPreview
                        project={project}
                        status={statusData}
                        checklist={checklistItems}
                        date={reportDate}
                        photos={photos.map(p => ({
                            id: p.id,
                            url: p.url,
                            caption: p.caption,
                            timestamp: reportDate // Use report date for photos too if needed
                        }))}
                    />
                </div>
            </div>
        </div>
    );
}
