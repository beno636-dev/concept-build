import React from 'react';
import { Project, SitePhoto } from '../types';
import { StatusData } from './StatusSection';
import { ChecklistItem } from './ChecklistSection';
import { formatDate } from '../lib/utils'; // Ensure utils is created

interface Props {
    project: Project;
    status: StatusData;
    checklist: ChecklistItem[];
    photos: SitePhoto[];
    date?: string; // Optional for backward/preview compatibility
}

export function ReportPreview({ project, status, checklist, photos, date }: Props) {
    return (
        <div className="max-w-[210mm] mx-auto bg-white min-h-[297mm] p-8 print:p-0 text-concept-black">
            {/* Header */}
            <header className="flex justify-between items-end border-b-4 border-concept-gold pb-6 mb-8">
                <div>
                    <h1 className="text-4xl font-extrabold tracking-tight mb-2 uppercase">
                        Weekly Project Update
                    </h1>
                    <p className="text-xl opacity-70 font-light">{project.name}</p>
                </div>
                <div className="text-right">
                    <div className="text-sm font-bold text-concept-gold uppercase tracking-widest mb-1">Concept Build</div>
                    <div>
                        <span className="text-xs text-gray-500 uppercase tracking-wider font-semibold block mb-1">Project Director</span>
                        <span className="text-sm font-medium text-concept-black">{project.projectDirector}</span>
                    </div>
                    <div className="text-sm text-gray-500">{formatDate(date || new Date().toISOString())}</div>
                    <div className="mt-2 text-lg font-bold">{project.pmCompletion}% Complete</div>
                </div>
            </header>

            {/* Project Overview */}
            <section className="grid grid-cols-2 gap-8 mb-10 break-inside-avoid">
                <div>
                    <h2 className="text-xl font-bold mb-4 uppercase tracking-wide border-b border-gray-200 pb-1">
                        Project Overview
                    </h2>
                    <div className="space-y-2 text-sm">
                        <p><span className="font-semibold">Project Manager:</span> {project.assignedUser}</p>
                        {project.projectDirector && project.projectDirector !== 'Unassigned' && (
                            <p><span className="font-semibold">Project Director:</span> {project.projectDirector}</p>
                        )}
                        {project.designer && project.designer !== 'Unassigned' && (
                            <p><span className="font-semibold">Designer:</span> {project.designer}</p>
                        )}
                        <p><span className="font-semibold">Current Status:</span> {project.status}</p>
                        <p><span className="font-semibold">Site Address:</span> {project.siteAddress || 'N/A'}</p>
                    </div>
                </div>
                <div>
                    <h2 className="text-xl font-bold mb-4 uppercase tracking-wide border-b border-gray-200 pb-1">
                        Key Dates
                    </h2>
                    <div className="space-y-2 text-sm">
                        <p><span className="font-semibold">Original PC Date:</span> {formatDate(project.timeline.end)}</p>
                        {project.practicalCompletion && <p><span className="font-semibold">Practical Completion:</span> {formatDate(project.practicalCompletion)}</p>}
                        {project.bpCompleted && <p><span className="font-semibold">BP Completed:</span> {formatDate(project.bpCompleted)}</p>}
                        {project.conDocCompleted && <p><span className="font-semibold">Con. Doc Completed:</span> {formatDate(project.conDocCompleted)}</p>}
                    </div>
                </div>
            </section>

            {/* Risk & Status (Issue Tracking) */}
            <section className="mb-10 break-inside-avoid">
                <h2 className="text-xl font-bold mb-4 uppercase tracking-wide border-b border-gray-200 pb-1">
                    Risk & Status
                </h2>
                <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                    {Object.entries(status).map(([category, item]) => (
                        <div key={category} className="break-inside-avoid">
                            <div className="flex justify-between items-center border-b border-gray-100 pb-2 mb-2">
                                <span className="font-bold text-sm uppercase">{category}</span>
                                <div className={`w-3 h-3 rounded-full border border-gray-200 
                                    ${item.status === 'green' ? 'bg-green-500' : ''}
                                    ${item.status === 'amber' ? 'bg-amber-500' : ''}
                                    ${item.status === 'red' ? 'bg-red-500' : ''}
                                 `} />
                            </div>

                            <div className="text-xs space-y-3">
                                {/* General Comment */}
                                {item.comment && (
                                    <p className="text-gray-600 italic whitespace-pre-wrap">{item.comment}</p>
                                )}

                                {/* Issues List */}
                                {item.issues && item.issues.length > 0 && (
                                    <div className="mt-2 space-y-2">
                                        {item.issues.map(issue => (
                                            <div key={issue.id} className="flex gap-2 items-start">
                                                <span className={`mt-0.5 font-bold ${issue.isResolved ? 'text-green-600' : 'text-concept-gold'}`}>
                                                    {issue.isResolved ? '✓' : '•'}
                                                </span>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-baseline">
                                                        <span className="font-semibold text-gray-800">{issue.type}</span>
                                                        <span className="text-gray-400 text-[10px]">{formatDate(issue.date)}</span>
                                                    </div>
                                                    <p className={`text-gray-600 ${issue.isResolved ? 'line-through opacity-50' : ''}`}>
                                                        {issue.description}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {(!item.comment && (!item.issues || item.issues.length === 0)) && (
                                    <p className="text-gray-400 italic">Nil to report</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="break-inside-avoid"></div>

            {/* Checklist */}
            {checklist.filter(i => i.isChecked).length > 0 && (
                <section className="mb-10 break-inside-avoid">
                    <h2 className="text-xl font-bold mb-4 uppercase tracking-wide border-b border-gray-200 pb-1">
                        Completed Checklist Items
                    </h2>
                    <ul className="grid grid-cols-2 gap-2">
                        {checklist.filter(i => i.isChecked).map(item => (
                            <li key={item.id} className="flex items-center gap-2 text-sm text-gray-700">
                                <span className="text-green-500 font-bold">✓</span>
                                {item.text}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Photos */}
            {photos.length > 0 && (
                <section className="break-inside-avoid">
                    <h2 className="text-xl font-bold mb-4 uppercase tracking-wide border-b border-gray-200 pb-1">
                        Site Photos
                    </h2>
                    <div className="grid grid-cols-2 gap-4">
                        {photos.map(photo => (
                            <div key={photo.id} className="break-inside-avoid mb-4">
                                <div className="border border-gray-200 rounded-lg overflow-hidden bg-gray-50 h-[300px] flex items-center justify-center">
                                    <img
                                        src={photo.url}
                                        alt={photo.caption}
                                        className="max-w-full max-h-full object-contain"
                                    />
                                </div>
                                <p className="mt-2 text-sm font-medium text-center text-gray-600 italic">
                                    {photo.caption}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
