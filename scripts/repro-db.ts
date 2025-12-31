import { db } from '@/lib/db';

async function main() {
    const projectId = '7004144296'; // Job 3815

    console.log("1. Testing Project Upsert...");
    try {
        const project = await db.project.upsert({
            where: { id: projectId },
            update: { updatedAt: new Date() },
            create: { id: projectId, name: "Test Project", updatedAt: new Date() }
        });
        console.log("✅ Project Upsert Success:", project.id);
    } catch (e: any) {
        console.error("❌ Project Upsert Failed:", e.code, e.message);
    }

    console.log("\n2. Testing Fetch Latest...");
    try {
        const report = await db.report.findFirst({
            where: { projectId },
            orderBy: { createdAt: 'desc' }
        });
        console.log("✅ Fetch Report Success:", report ? "Found" : "Null");
    } catch (e: any) {
        console.error("❌ Fetch Report Failed:", e.message);
    }
}

main()
    .catch(e => console.error(e))
    .finally(async () => {
        await db.$disconnect();
    });
