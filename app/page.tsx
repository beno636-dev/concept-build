
import { fetchProjects } from '@/lib/monday';
import { db } from '@/lib/db';
import { ProjectDashboard } from '@/components/ProjectDashboard';
import { Project } from '@/types';

export const dynamic = 'force-dynamic'; // Ensure we always fetch the real-time latest status

export default async function Home() {
  const projects = await fetchProjects();

  // Fetch all reports to determine the absolute latest in JS (most robust way)
  // We sort by weekEnding desc, and then by creation time if possible (assuming standard ID or if we add createdAt)
  // Let's grab them all and reduce.
  const allReports = await db.report.findMany({
    orderBy: [
      { weekEnding: 'desc' },
      { createdAt: 'desc' } // Tie-breaker for same week: latest created wins
    ],
    select: {
      id: true,
      projectId: true,
      statusJson: true,
      weekEnding: true,
      createdAt: true
    }
  });

  // Create a map of ProjectID -> Latest Report
  const latestReportMap = new Map();

  for (const report of allReports) {
    if (!latestReportMap.has(report.projectId)) {
      latestReportMap.set(report.projectId, report);
    }
  }

  // Map status back to project objects
  const projectsWithStatus: Project[] = projects.map((p): Project => {
    const report = latestReportMap.get(p.id);
    let statusLights = null;

    if (report && report.statusJson) {
      try {
        const rawStatus = JSON.parse(String(report.statusJson));
        // rawStatus is like { "Programme": { status: "green" }, ... }
        // We need to map to { programme: 'green', budget: 'green', hns: 'green', quality: 'green' }

        statusLights = {
          programme: rawStatus['Programme']?.status || 'grey',
          budget: rawStatus['Procurement']?.status || 'grey', // Mapping Procurement to Budget for now
          hns: rawStatus['Health & Safety']?.status || 'grey',
          quality: rawStatus['Quality & Compliance']?.status || 'grey'
        };
      } catch (e) {
        console.error("Error parsing status JSON", e);
      }
    }

    // Explicitly return a Project object
    return {
      ...p,
      latestReport: statusLights,
      lastReportDate: report?.weekEnding
    };
  });

  return (
    <main className="min-h-screen bg-concept-cream p-6 pb-20">
      <header className="mb-8 pt-4">
        <a href="/" className="inline-block">
          <img src="/concept-logo.png" alt="Concept Build" className="h-16 w-auto" />
        </a>
        <p className="text-concept-black opacity-80 mt-1 text-sm">
          Executive Dashboard
        </p>
      </header>

      <section>
        <ProjectDashboard projects={projectsWithStatus} />
      </section>

      <footer className="fixed bottom-0 left-0 w-full bg-concept-black text-concept-cream text-center py-3 text-xs z-10">
        Concept Construction &copy; {new Date().getFullYear()}
      </footer>
    </main>
  );
}
