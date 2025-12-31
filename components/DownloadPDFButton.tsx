"use client";

import { Button } from './ui/Button';
import { generateReportPDF } from '@/lib/pdf';
import { Project } from '@/types';

interface Props {
    project: Project;
    status: any;
    checklist: any[];
    photos: any[];
    reportDate: string;
}

export function DownloadPDFButton({ project, status, checklist, photos, reportDate }: Props) {
    const handleDownload = () => {
        try {
            generateReportPDF(project, status, checklist, photos, reportDate);
        } catch (error) {
            console.error("Failed to generate PDF", error);
            alert("Failed to generate PDF. Please try again.");
        }
    };

    return (
        <Button onClick={handleDownload} className="bg-concept-gold text-white hover:bg-yellow-600">
            Download PDF
        </Button>
    );
}
