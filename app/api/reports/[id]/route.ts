import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        if (!id) {
            return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
        }

        // Delete associated issues first? (Optional, depending on cascade)
        // Prisma usually handles cascade if configured, but let's just delete the report.
        // Actually, issues are linked to Project, not directly to Report in my schema recollection?
        // Let's check schema/setup. 
        // Based on previous edits, Issues are Upserted by ProjectId + Date. They are not strictly children of a Report.
        // So deleting a Report just removes the snapshot.

        await db.report.delete({
            where: { id },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Error deleting report:', error);
        return NextResponse.json(
            { error: 'Failed to delete report' },
            { status: 500 }
        );
    }
}
