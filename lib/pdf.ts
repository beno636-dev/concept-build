import jsPDF from 'jspdf';
import { Project } from '../types';
import { formatDate } from './utils';

// Helper to load image from URL/Base64
const loadImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
    });
};

// Update signature to accept date string (YYYY-MM-DD or ISO)
export const generateReportPDF = async (project: any, status: any, checklist: any[], photos: any[], reportDate: string) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 20;

    // BRANDING COLORS
    const conceptBlack = '#1a1a1a';
    const conceptGold = '#D4AF37';
    const conceptCream = '#f9f9f5';

    // --- HEADER ---
    const drawHeader = async () => {
        // Logo Placeholder (Text for now, or simple shape)
        doc.setFillColor(conceptGold); // Changed to Gold
        doc.rect(0, 0, pageWidth, 40, 'F'); // Header bg

        // Load Logo
        try {
            const logoUrl = '/concept-logo.png';
            const logoImg = await loadImage(logoUrl);
            const logoWidth = 40; // Adjust based on aspect ratio
            const logoHeight = 15;
            const logoRatio = logoImg.width / logoImg.height;

            // Maintain aspect ratio
            const displayWidth = logoHeight * logoRatio;

            doc.addImage(logoImg, 'PNG', margin, 12, displayWidth, logoHeight);

        } catch (e) {
            console.error("Failed to load logo for PDF", e);
            // Fallback to text if image fails
            doc.setTextColor(conceptBlack); // Black text on Gold bg
            doc.setFontSize(22);
            doc.setFont('helvetica', 'bold');
            doc.text('CONCEPT', margin, 20);
        }

        doc.setTextColor(conceptBlack); // Black text for title
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('WEEKLY PROJECT UPDATE', margin, 35);

        // Date Top Right
        doc.setTextColor(conceptBlack); // Black text for date
        doc.setFontSize(10);
        // Use provided reportDate
        doc.text(formatDate(reportDate), pageWidth - margin, 25, { align: 'right' });
    };

    await drawHeader();

    // Initial Y Position
    let yPos = 55;

    // --- PROJECT INFO ---
    doc.setTextColor(conceptBlack);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(project.name, margin, yPos);

    yPos += 10;

    doc.setDrawColor(200, 200, 200);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 10;

    // Details Grid
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');

    // Col 1
    doc.text(`Project Manager: ${project.assignedUser || 'N/A'}`, margin, yPos);
    doc.text(`Status: ${project.status}`, margin, yPos + 6);
    if (project.pmCompletion) doc.text(`Completion: ${project.pmCompletion}%`, margin, yPos + 12);

    // Col 2
    const col2X = pageWidth / 2;
    doc.text(`Report Date: ${formatDate(reportDate)}`, col2X, yPos);
    // Add more fields if available in project object

    yPos += 25;

    // --- STATUS SUMMARY ---
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setFillColor(conceptCream);
    doc.rect(margin, yPos - 6, pageWidth - (margin * 2), 10, 'F');
    doc.text('EXECUTIVE SUMMARY', margin + 2, yPos);
    yPos += 12;

    for (const [category, item] of Object.entries(status)) {
        // Check Page Break
        if (yPos > pageHeight - 30) {
            doc.addPage();
            await drawHeader();
            yPos = 55;
        }

        const statusColor = (item as any).status === 'green' ? '#22c55e' : (item as any).status === 'amber' ? '#f59e0b' : '#ef4444';

        // Status Dot
        doc.setFillColor(statusColor);
        doc.circle(margin + 2, yPos - 1, 2, 'F');

        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(conceptBlack);
        doc.text(category, margin + 8, yPos);

        doc.setFont('helvetica', 'normal');
        const statusLabel = (item as any).status === 'green' ? 'On Track' : (item as any).status === 'amber' ? 'At Risk' : 'Critical';
        doc.text(`- ${statusLabel}`, margin + 60, yPos);

        yPos += 6;

        if ((item as any).comment) {
            doc.setFontSize(9);
            doc.setTextColor(80, 80, 80);
            const lines = doc.splitTextToSize((item as any).comment, pageWidth - (margin * 2) - 10);
            doc.text(lines, margin + 8, yPos);
            yPos += (lines.length * 4) + 4;
        } else {
            yPos += 2;
        }
    }

    yPos += 10;

    // --- PHOTOS ---
    if (photos && photos.length > 0) {
        doc.addPage();
        await drawHeader();
        yPos = 55;

        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(conceptBlack);
        doc.text('SITE PHOTOS', margin, yPos);
        yPos += 15;

        // Grid Settings
        const columns = 2;
        const imgWidth = (pageWidth - (margin * 2) - 10) / columns; // 10mm gap
        const imgHeight = imgWidth * 0.75; // 4:3 aspect ratio

        let col = 0;
        // Load all images first
        for (let i = 0; i < photos.length; i++) {
            const photo = photos[i];

            // Check Page Break
            // If new row will overflow
            if (col === 0 && yPos + imgHeight + 20 > pageHeight - margin) {
                doc.addPage();
                await drawHeader();
                yPos = 55;
            }

            try {
                // If it's a relative URL (from our server), prepend origin if needed or use directly ?
                // jsPDF needs base64 or complete URL.
                // Our photos.url might be `/uploads/...` or `data:image...`
                // If it's `/uploads/...`, we need strictly same-origin or crossOrigin support.
                // For local files, it's tricky. Let's try to fetch them to blob->base64 if they aren't data uris.

                let imgData = photo.url;
                if (!imgData.startsWith('data:')) {
                    // Attempt to convert to base64 if it's a URL
                    const resp = await fetch(imgData);
                    const blob = await resp.blob();
                    imgData = await new Promise((resolve) => {
                        const reader = new FileReader();
                        reader.onloadend = () => resolve(reader.result);
                        reader.readAsDataURL(blob);
                    });
                }

                const x = margin + (col * (imgWidth + 10));
                doc.addImage(imgData, 'JPEG', x, yPos, imgWidth, imgHeight);

                // Caption
                if (photo.caption) {
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'italic');
                    doc.setTextColor(60, 60, 60);
                    const captionLines = doc.splitTextToSize(photo.caption, imgWidth);
                    doc.text(captionLines, x, yPos + imgHeight + 5);
                }

                col++;
                if (col >= columns) {
                    col = 0;
                    yPos += imgHeight + 20; // Row height + padding
                }

            } catch (err) {
                console.error("Failed to add image to PDF", err);
                doc.text(`[Image Failed to Load]`, margin + (col * (imgWidth + 10)), yPos + 10);
                col++;
                if (col >= columns) { col = 0; yPos += imgHeight + 20; }
            }
        }
    }

    // Save
    doc.save(`${project.name.replace(/\s+/g, '_')}_Weekly_Update.pdf`);
};
