import { fetchProjects } from '@/lib/monday';
import { ReportForm } from '@/components/ReportForm';
import { notFound } from 'next/navigation';

interface Props {
    params: Promise<{
        id: string;
    }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
    const projects = await fetchProjects();
    return projects.map((project) => ({
        id: project.id,
    }));
}

export default async function ReportPage(props: Props) {
    const params = await props.params;
    const projects = await fetchProjects();
    const project = projects.find((p) => p.id === params.id);

    if (!project) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-concept-cream p-6">
            <header className="mb-8 pt-4">
                <a href="/" className="inline-block">
                    <img src="/concept-logo.png" alt="Concept Build" className="h-16 w-auto" />
                </a>
                <p className="text-concept-black opacity-80 mt-1 text-sm">
                    Weekly Site Reporter
                </p>
            </header>

            <ReportForm project={project} />
        </main>
    );
}
