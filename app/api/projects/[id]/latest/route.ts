import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const projectId = params.id;

        // 1. Fetch latest report
        const lastReport = await db.report.findFirst({
            where: { projectId },
            orderBy: { createdAt: 'desc' },
        });

        // 2. Fetch all open issues
        const openIssues = await db.issue.findMany({
            where: {
                projectId,
                isResolved: false
            },
        });

        // 3. Return combined data
        return NextResponse.json({
            success: true,
            lastReport: lastReport ? {
                ...lastReport,
                // Parse JSON fields
                status: JSON.parse(lastReport.statusJson),
                checklist: JSON.parse(lastReport.checklistJson),
                photos: JSON.parse(lastReport.photosJson || '[]'), // Explicitly return parsed photos
            } : null,
            openIssues: openIssues.map(i => ({
                ...i,
                date: i.date // Keep as string YYYY-MM-DD
            }))
        });

    } catch (error) {
        console.error('Error fetching project data:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch data' }, { status: 500 });
    }
}
