import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import fs from 'fs';
import path from 'path';

export async function POST(req: Request) {
    try {
        const data = await req.json();
        const { projectId, pmCompletion, status, checklist, photos, date } = data;

        if (!projectId) {
            return NextResponse.json({ success: false, error: 'ProjectId is required' }, { status: 400 });
        }

        // Validate Date
        let reportDate = new Date();
        if (date) {
            const parsed = new Date(date);
            if (!isNaN(parsed.getTime())) {
                reportDate = parsed;
            }
        }

        // 1. Image Persistence Logic
        const processedPhotos = [];
        if (photos && Array.isArray(photos)) {
            const uploadDir = path.join(process.cwd(), 'public', 'uploads');
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            for (const photo of photos) {
                // If URL is base64, save it
                if (photo.url && photo.url.startsWith('data:image')) {
                    try {
                        const matches = photo.url.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
                        if (matches && matches.length === 3) {
                            const ext = matches[1];
                            const base64Data = matches[2];
                            const filename = `${projectId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${ext}`;
                            const filepath = path.join(uploadDir, filename);

                            fs.writeFileSync(filepath, base64Data, 'base64');

                            // Update photo object with public URL
                            processedPhotos.push({
                                ...photo,
                                url: `/uploads/${filename}` // Public path
                            });
                        } else {
                            // Invalid base64, keep or skip? Keep just in case but it likely won't load
                            processedPhotos.push(photo);
                        }
                    } catch (e) {
                        console.error("Failed to save image", e);
                        processedPhotos.push(photo); // Fallback to original (broken)
                    }
                } else {
                    // Already a URL (e.g. existing upload), keep it
                    processedPhotos.push(photo);
                }
            }
        }

        // 2. Upsert Project (Ensure it exists)
        await db.project.upsert({
            where: { id: projectId },
            update: { updatedAt: new Date() }, // Just touch it
            create: { id: projectId, name: "Unknown Project", updatedAt: new Date() }
        });

        // 3. Create Report
        const report = await db.report.create({
            data: {
                projectId,
                pmCompletion: parseInt(String(pmCompletion || 0)) || 0,
                statusJson: JSON.stringify(status || {}),
                checklistJson: JSON.stringify(checklist || []),
                photosJson: JSON.stringify(processedPhotos || []), // Use processed photos
                weekEnding: reportDate,
            },
        });

        // 3. Handle Issues (UPSERT Logic)
        const issuesToSave: any[] = [];
        if (status && typeof status === 'object') {
            Object.entries(status).forEach(([category, item]: [string, any]) => {
                if (item?.issues && Array.isArray(item.issues)) {
                    item.issues.forEach((issue: any) => {
                        if (issue.description) {
                            issuesToSave.push({ ...issue, category });
                        }
                    });
                }
            });
        }

        for (const issue of issuesToSave) {
            // Robust Upsert: Match by Description + Date + Type + Project
            // This avoids creating duplicates if the user saves multiple times or re-loads.
            const issueDate = issue.date || new Date().toISOString().split('T')[0];

            const existing = await db.issue.findFirst({
                where: {
                    projectId,
                    description: issue.description,
                    type: issue.type,
                    date: issueDate
                }
            });

            if (existing) {
                await db.issue.update({
                    where: { id: existing.id },
                    data: {
                        isResolved: !!issue.isResolved,
                        resolvedAt: issue.isResolved ? new Date() : null,
                        category: issue.category // Update category just in case
                    }
                });
            } else {
                await db.issue.create({
                    data: {
                        projectId,
                        category: issue.category || 'General',
                        type: issue.type || 'Issue',
                        description: issue.description,
                        date: issueDate,
                        isResolved: !!issue.isResolved,
                        resolvedAt: issue.isResolved ? new Date() : null
                    }
                });
            }
        }

        return NextResponse.json({ success: true, reportId: report.id });
    } catch (error) {
        console.error('Error saving report:', error);
        return NextResponse.json({ success: false, error: 'Failed to save report: ' + String(error) }, { status: 500 });
    }
}
