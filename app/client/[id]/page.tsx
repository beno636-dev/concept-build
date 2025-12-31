import { fetchProjects } from '@/lib/monday';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDate } from '@/lib/utils';
import { Project } from '@/types';

// Force dynamic rendering to ensure fresh data
export const dynamic = 'force-dynamic';

interface Props {
    params: Promise<{
        id: string;
    }>;
}

// Function to fetch reports from our internal API (server-side call)
async function getReports(projectId: string) {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/projects/${projectId}/reports`, {
        cache: 'no-store'
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.success ? data.reports : [];
}

export default async function ClientPortalPage(props: Props) {
    const params = await props.params;
    const projects = await fetchProjects();
    const project = projects.find((p) => p.id === params.id);

    if (!project) {
        notFound();
    }

    const reports = await getReports(project.id);

    return (
        <main className="min-h-screen bg-concept-cream p-6 pb-20">
            <header className="mb-8 pt-4 border-b border-concept-gold pb-6">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="mb-4">
                            <Link href={`/client/${project.id}`} className="block">
                                <img src="/concept-logo.png" alt="Concept Build" className="h-16 w-auto" />
                            </Link>
                        </div>
                        <h1 className="text-3xl font-bold text-concept-black tracking-tight mb-2">
                            {project.name}
                        </h1>
                        <p className="text-concept-black opacity-80">
                            Client Portal
                        </p>
                    </div>
                    <div className="text-right hidden sm:block">
                        <div className="text-concept-gold font-bold uppercase tracking-wider text-sm">
                            Concept Build
                        </div>
                    </div>
                </div>
            </header>

            <section>
                <h2 className="text-lg font-semibold text-concept-black mb-6 uppercase tracking-wider">
                    Weekly Reports
                </h2>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {reports.length === 0 ? (
                        <div className="col-span-full py-12 text-center bg-white rounded-lg border border-dashed border-gray-300">
                            <p className="text-gray-500">No reports have been published yet.</p>
                        </div>
                    ) : (
                        // Only show the LATEST report
                        [reports[0]].map((report: any) => (
                            <Link href={`/client/${project.id}/report/${report.id}`} key={report.id} className="block group md:col-span-2 lg:col-span-1">
                                <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 transition-all group-hover:shadow-md group-hover:border-concept-gold/30 border-l-4 border-l-concept-gold">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <p className="text-xs font-bold text-concept-gold uppercase tracking-wider mb-1">
                                                LATEST REPORT
                                            </p>
                                            <p className="text-lg font-bold text-concept-black">
                                                Week Ending {formatDate(report.weekEnding)}
                                            </p>
                                        </div>
                                        <div className={`w-4 h-4 rounded-full border border-gray-100 ${report.overallStatus === 'green' ? 'bg-green-500' :
                                            report.overallStatus === 'amber' ? 'bg-amber-500' : 'bg-red-500'
                                            }`} title={`Status: ${report.overallStatus}`} />
                                    </div>

                                    <div className="flex justify-between items-end border-t border-gray-50 pt-4">
                                        <div>
                                            <p className="text-xs text-gray-500 mb-0.5">Progress</p>
                                            <p className="text-2xl font-extrabold text-concept-black">
                                                {report.pmCompletion}%
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <span className="inline-block bg-concept-black text-white text-xs px-3 py-1.5 rounded-full font-bold group-hover:bg-concept-gold transition-colors">
                                                View Full Update &rarr;
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </section>
        </main>
    );
}
