"use client";

import { useState, useMemo } from 'react';
import { Project } from '../types';
import { ProjectCard } from './ProjectCard';
import { Button } from './ui/Button';

interface Props {
    projects: Project[];
}

export function ProjectDashboard({ projects }: Props) {
    const [selectedPM, setSelectedPM] = useState<string>('All');
    const [selectedPD, setSelectedPD] = useState<string>('All');
    const [selectedStatus, setSelectedStatus] = useState<string>('All');

    // Extract unique values for filters (splitting multiple names)
    const allPMs = useMemo(() => {
        const pms = new Set<string>();
        projects.forEach(p => {
            if (p.assignedUser) {
                // Split by comma or ' & ' to handle "Ben Mensink, John Doe" or "Ben & John"
                p.assignedUser.split(/[,&]+/).forEach(name => pms.add(name.trim()));
            }
        });
        return ['All', ...Array.from(pms)].sort();
    }, [projects]);

    const allPDs = useMemo(() => {
        const pds = new Set<string>();
        projects.forEach(p => {
            if (p.projectDirector) {
                p.projectDirector.split(/[,&]+/).forEach(name => pds.add(name.trim()));
            }
        });
        return ['All', ...Array.from(pds)].sort();
    }, [projects]);

    const filteredProjects = useMemo(() => {
        return projects.filter(project => {
            // Check if the project's PM string INCLUDES the selected name
            const matchesPM = selectedPM === 'All' || (project.assignedUser && project.assignedUser.includes(selectedPM));
            const matchesPD = selectedPD === 'All' || (project.projectDirector && project.projectDirector.includes(selectedPD));

            let matchesStatus = true;
            if (selectedStatus !== 'All') {
                // Check if ANY of the 4 lights match the selected status (Red/Amber)
                const report = project.latestReport;
                if (!report) {
                    matchesStatus = false; // No report = no match for specific colors
                } else {
                    const values = Object.values(report); // ['green', 'red', etc]
                    if (selectedStatus === 'red') {
                        matchesStatus = values.includes('red');
                    } else if (selectedStatus === 'amber') {
                        matchesStatus = values.includes('amber');
                    } else if (selectedStatus === 'green') {
                        matchesStatus = values.every(v => v === 'green');
                    }
                }
            }

            return matchesPM && matchesPD && matchesStatus;
        });
    }, [projects, selectedPM, selectedPD, selectedStatus]);

    const handleClear = () => {
        setSelectedPM('All');
        setSelectedPD('All');
        setSelectedStatus('All');
    };

    return (
        <div>
            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8 flex flex-wrap gap-4 items-end">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                        Status
                    </label>
                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="w-full min-w-[140px] px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-concept-gold focus:border-transparent text-concept-black"
                    >
                        <option value="All">All Projects</option>
                        <option value="red">🔴 Critical (Red)</option>
                        <option value="amber">🟠 At Risk (Amber)</option>
                        <option value="green">🟢 On Track</option>
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                        Project Director
                    </label>
                    <select
                        value={selectedPD}
                        onChange={(e) => setSelectedPD(e.target.value)}
                        className="w-full min-w-[200px] px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-concept-gold focus:border-transparent text-concept-black"
                    >
                        {allPDs.map(pd => (
                            <option key={pd} value={pd}>{pd}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                        Project Manager
                    </label>
                    <select
                        value={selectedPM}
                        onChange={(e) => setSelectedPM(e.target.value)}
                        className="w-full min-w-[200px] px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-concept-gold focus:border-transparent text-concept-black"
                    >
                        {allPMs.map(pm => (
                            <option key={pm} value={pm}>{pm}</option>
                        ))}
                    </select>
                </div>

                {(selectedPM !== 'All' || selectedPD !== 'All' || selectedStatus !== 'All') && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleClear}
                        className="text-gray-500 hover:text-red-500 hover:bg-red-50 text-xs self-center mb-1"
                    >
                        Clear Filters
                    </Button>
                )}

                <div className="ml-auto text-xs text-gray-400 self-center mb-2">
                    Showing {filteredProjects.length} of {projects.length} projects
                </div>
            </div>

            {/* Grid */}
            <div className="space-y-4">
                {filteredProjects.length === 0 ? (
                    <div className="text-center py-20 bg-white/50 rounded-lg border border-dashed border-gray-300">
                        <p className="text-gray-500 font-medium">No projects match the selected filters.</p>
                        <Button variant="ghost" onClick={handleClear} className="mt-2 text-concept-gold hover:bg-transparent hover:underline">
                            Clear filters to see all projects
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {filteredProjects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
