import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
    req: Request,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const projectId = params.id;

        const reports = await db.report.findMany({
            where: { projectId },
            orderBy: { weekEnding: 'desc' },
            select: {
                id: true,
                weekEnding: true,
                pmCompletion: true,
                statusJson: true,
            }
        });

        // Parse the statusJson to get the overall status from the first item or a summary
        // Usually the "overall status" is not explicitly stored, but we can derive it or take "Programme" status
        // For the list view, let's parse it and maybe return a derived status.

        const reportsWithStatus = reports.map(r => {
            let status = 'green';
            try {
                const statusData = JSON.parse(r.statusJson);
                // Simple logic: if any section is red -> red, else if amber -> amber, else green
                const allStatuses = Object.values(statusData).map((s: any) => s.status);
                if (allStatuses.includes('red')) status = 'red';
                else if (allStatuses.includes('amber')) status = 'amber';
            } catch (e) {
                // fallback
            }

            return {
                id: r.id,
                weekEnding: r.weekEnding,
                pmCompletion: r.pmCompletion,
                overallStatus: status
            };
        });

        return NextResponse.json({ success: true, reports: reportsWithStatus });

    } catch (error) {
        console.error('Error fetching reports:', error);
        return NextResponse.json({ success: false, error: 'Failed to fetch reports' }, { status: 500 });
    }
}
