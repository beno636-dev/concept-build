
import { Project } from '@/types';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';

interface ProjectCardProps {
    project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
    const lights = project.latestReport || {
        programme: 'grey',
        budget: 'grey',
        hns: 'grey',
        quality: 'grey'
    };

    const getLightColor = (status: string) => {
        switch (status) {
            case 'green': return 'bg-green-500';
            case 'amber': return 'bg-amber-500';
            case 'red': return 'bg-red-500';
            default: return 'bg-gray-300';
        }
    };

    return (
        <Link
            href={`/report/${project.id}`}
            className="block w-full group"
        >
            <div className="bg-white border-l-4 border-concept-gold p-5 shadow-sm hover:shadow-lg transition-all duration-200 mb-4 rounded-r-lg flex flex-col md:flex-row gap-4 items-start md:items-center">

                {/* Main Info */}
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                        <h2 className="text-lg font-bold text-concept-black group-hover:text-concept-gold transition-colors">{project.name}</h2>
                        <span className="bg-gray-100 text-gray-600 text-[10px] uppercase font-bold px-2 py-0.5 rounded tracking-wide">
                            {project.status || 'Active'}
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-500">
                        <p>
                            <span className="font-semibold text-gray-700">PM:</span> {project.assignedUser}
                        </p>
                        <p>
                            <span className="font-semibold text-gray-700">End:</span> {formatDate(project.timeline.end)}
                        </p>
                        <p>
                            <span className="font-semibold text-gray-700">Updated:</span> {project.lastReportDate ? formatDate(String(project.lastReportDate)) : 'Never'}
                        </p>
                    </div>
                </div>

                {/* Traffic Lights */}
                <div className="flex gap-4 md:mr-8 bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <div className="flex flex-col items-center gap-1">
                        <div className={`w-3 h-3 rounded-full ${getLightColor(lights.programme)}`} />
                        <span className="text-[9px] uppercase font-bold text-gray-400">Prog</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <div className={`w-3 h-3 rounded-full ${getLightColor(lights.budget)}`} />
                        <span className="text-[9px] uppercase font-bold text-gray-400">Cost</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <div className={`w-3 h-3 rounded-full ${getLightColor(lights.hns)}`} />
                        <span className="text-[9px] uppercase font-bold text-gray-400">H&S</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                        <div className={`w-3 h-3 rounded-full ${getLightColor(lights.quality)}`} />
                        <span className="text-[9px] uppercase font-bold text-gray-400">Qual</span>
                    </div>
                </div>

                <div className="self-center">
                    <span className="w-8 h-8 flex items-center justify-center rounded-full bg-concept-gold text-white opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0">
                        &rarr;
                    </span>
                </div>
            </div>
        </Link>
    );
}
