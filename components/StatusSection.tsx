"use client";

import React, { useState } from 'react';
import { Button } from './ui/Button';
import { SpeechTextarea } from './ui/SpeechTextarea';
import { Input } from './ui/Input';
import { formatDate } from '../lib/utils';

export interface Issue {
    id: string;
    type: string;
    description: string;
    date: string;
    isResolved: boolean;
}

export interface StatusItem {
    status: 'green' | 'amber' | 'red';
    comment: string; // General comment for the category
    issues: Issue[];
}

export type StatusData = Record<string, StatusItem>;

interface Props {
    data: StatusData;
    onChange: (data: StatusData) => void;
}

const STATUS_OPTIONS = [
    { value: 'green', label: 'On Track', color: 'bg-green-500' },
    { value: 'amber', label: 'At Risk', color: 'bg-amber-500' },
    { value: 'red', label: 'Critical', color: 'bg-red-500' },
] as const;

// Configuration for dropdowns
const ISSUE_TYPES: Record<string, string[]> = {
    'Procurement': ['Supplier Delay', 'Pricing Variance', 'Long-lead Item', 'Awaiting Approval', 'Other'],
    'Design & Scope': ['Client-initiated', 'Consultant-initiated', 'Construction-driven', 'Other'],
    'Health & Safety': ['Near Miss', 'First Aid', 'Notifiable Incident', 'Site Hazard', 'Other'],
    'Quality & Compliance': ['Minor Defect', 'Rework Required', 'Compliance Risk', 'Other'],
    'Programme': ['Delay', 'Extension of Time', 'Other'],
    'Client Led Scope Changes': ['Scope Addition', 'Scope Reduction', 'Specification Change', 'Other']
};

export function StatusSection({ data, onChange }: Props) {
    // Local state for new issue forms
    const [newIssue, setNewIssue] = useState<Record<string, Partial<Issue>>>({});
    // Toggle state for showing the form
    const [showAddForm, setShowAddForm] = useState<Record<string, boolean>>({});

    // State for editing an existing issue: { category: "Procurement", issueId: "123", tempValues: { ... } }
    const [editingIssue, setEditingIssue] = useState<{ category: string, issueId: string, tempValues: Issue } | null>(null);

    const handleUpdate = (category: string, field: keyof StatusItem, value: any) => {
        onChange({
            ...data,
            [category]: {
                ...data[category],
                [field]: value
            }
        });
    };

    const handleAddIssue = (category: string) => {
        const issue = newIssue[category];
        if (!issue || !issue.description || !issue.type) return;

        const newIssueItem: Issue = {
            id: Math.random().toString(36).substr(2, 9),
            type: issue.type || 'Other',
            description: issue.description,
            date: issue.date || new Date().toISOString().split('T')[0],
            isResolved: false
        };

        const currentIssues = data[category].issues || [];
        handleUpdate(category, 'issues', [...currentIssues, newIssueItem]);

        // Reset form and hide it
        setNewIssue({ ...newIssue, [category]: {} });
        setShowAddForm({ ...showAddForm, [category]: false });
    };

    const handleToggleResolve = (category: string, issueId: string) => {
        const currentIssues = data[category].issues || [];
        const updatedIssues = currentIssues.map(issue =>
            issue.id === issueId ? { ...issue, isResolved: !issue.isResolved } : issue
        );
        handleUpdate(category, 'issues', updatedIssues);
    };

    const updateNewIssue = (category: string, field: keyof Issue, value: string) => {
        setNewIssue({
            ...newIssue,
            [category]: {
                ...newIssue[category],
                [field]: value
            }
        });
    };

    // Editing Handlers
    const startEditing = (category: string, issue: Issue) => {
        setEditingIssue({ category, issueId: issue.id, tempValues: { ...issue } });
    };

    const cancelEditing = () => {
        setEditingIssue(null);
    };

    const saveEditing = () => {
        if (!editingIssue) return;
        const { category, tempValues } = editingIssue;

        const currentIssues = data[category].issues || [];
        const updatedIssues = currentIssues.map(issue =>
            issue.id === tempValues.id ? tempValues : issue
        );

        handleUpdate(category, 'issues', updatedIssues);
        setEditingIssue(null);
    };

    const updateEditingValue = (field: keyof Issue, value: any) => {
        if (!editingIssue) return;
        setEditingIssue({
            ...editingIssue,
            tempValues: { ...editingIssue.tempValues, [field]: value }
        });
    };

    return (
        <section>
            <h1 className="text-4xl font-extrabold text-concept-black border-b-4 border-concept-gold pb-2 inline-block mb-8">
                Risk & Status
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
                {Object.entries(data).map(([category, item]) => (
                    <div key={category} className="space-y-4 break-inside-avoid shadow-sm p-4 rounded-xl border border-gray-100 bg-white">
                        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                            <h3 className="text-xl font-bold text-concept-black">{category}</h3>
                            <div className="flex gap-2">
                                {STATUS_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        onClick={() => handleUpdate(category, 'status', opt.value)}
                                        className={`w-6 h-6 rounded-full border-2 transition-all ${item.status === opt.value
                                            ? `${opt.color} border-concept-black scale-110 shadow-md`
                                            : 'bg-white border-gray-200 hover:border-gray-400'
                                            }`}
                                        title={opt.label}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* General Comment */}
                        <div>
                            <SpeechTextarea
                                value={item.comment}
                                onChange={(e) => handleUpdate(category, 'comment', e.target.value)}
                                placeholder={item.status !== 'green' ? "Required comment... (Dictation available)" : "General comments... (Dictation available)"}
                                className={`text-sm min-h-[60px] ${item.status !== 'green' && !item.comment ? 'border-red-300 ring-1 ring-red-200' : ''}`}
                            />
                        </div>

                        {/* Issues List */}
                        {item.issues && item.issues.length > 0 && (
                            <div className="space-y-2">
                                <p className="text-xs font-bold text-gray-500 uppercase">Tracked Items</p>
                                {item.issues.map(issue => {
                                    const isEditing = editingIssue?.issueId === issue.id;

                                    if (isEditing) {
                                        return (
                                            <div key={issue.id} className="bg-concept-gold/5 p-3 rounded-lg border border-concept-gold/30 space-y-2">
                                                <div className="grid grid-cols-2 gap-2">
                                                    <select
                                                        className="w-full px-2 py-1 text-xs border rounded bg-white"
                                                        value={editingIssue.tempValues.type}
                                                        onChange={(e) => updateEditingValue('type', e.target.value)}
                                                    >
                                                        {ISSUE_TYPES[category]?.map(t => <option key={t} value={t}>{t}</option>)}
                                                    </select>
                                                    <Input
                                                        type="date"
                                                        value={editingIssue.tempValues.date}
                                                        onChange={(e) => updateEditingValue('date', e.target.value)}
                                                        className="h-7 text-xs"
                                                    />
                                                </div>
                                                <Input
                                                    value={editingIssue.tempValues.description}
                                                    onChange={(e) => updateEditingValue('description', e.target.value)}
                                                    className="text-xs"
                                                />
                                                <div className="flex justify-end gap-2">
                                                    <Button size="sm" variant="ghost" onClick={cancelEditing} className="h-6 text-xs text-gray-500">Cancel</Button>
                                                    <Button size="sm" onClick={saveEditing} className="h-6 text-xs bg-concept-gold text-white hover:bg-concept-black">Save</Button>
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <div key={issue.id} className={`group flex items-start gap-3 p-3 rounded-lg text-sm border transition-colors ${issue.isResolved ? 'bg-gray-50 border-gray-200 opacity-60' : 'bg-concept-cream/30 border-concept-gold/20 hover:border-concept-gold/50'}`}>
                                            <input
                                                type="checkbox"
                                                checked={issue.isResolved}
                                                onChange={() => handleToggleResolve(category, issue.id)}
                                                className="mt-1 h-4 w-4 rounded border-gray-300 text-concept-gold focus:ring-concept-gold"
                                            />
                                            <div className="flex-1">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-concept-black">{issue.type}</span>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-gray-500">{formatDate(issue.date)}</span>
                                                        <button
                                                            onClick={() => startEditing(category, issue)}
                                                            className="text-gray-300 hover:text-concept-gold opacity-0 group-hover:opacity-100 transition-opacity"
                                                            title="Edit Item"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className={`text-gray-700 ${issue.isResolved ? 'line-through' : ''}`}>{issue.description}</p>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Add New Issue Toggle / Form */}
                        <div className="mt-4">
                            {!showAddForm[category] ? (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="w-full text-xs text-gray-500 border-dashed hover:border-concept-gold hover:text-concept-black"
                                    onClick={() => setShowAddForm({ ...showAddForm, [category]: true })}
                                >
                                    + Add New Item
                                </Button>
                            ) : (
                                <div className="bg-gray-50 p-3 rounded-lg space-y-3">
                                    <div className="flex justify-between items-center">
                                        <p className="text-xs font-bold text-gray-500 uppercase">New Item Details</p>
                                        <button
                                            onClick={() => setShowAddForm({ ...showAddForm, [category]: false })}
                                            className="text-xs text-gray-400 hover:text-red-500"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <select
                                            className="w-full h-9 px-3 py-1 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-concept-gold/50 bg-white"
                                            value={newIssue[category]?.type || ''}
                                            onChange={(e) => updateNewIssue(category, 'type', e.target.value)}
                                        >
                                            <option value="">Type...</option>
                                            {ISSUE_TYPES[category]?.map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                        <Input
                                            type="date"
                                            value={newIssue[category]?.date || new Date().toISOString().split('T')[0]} // Default to today
                                            onChange={(e) => updateNewIssue(category, 'date', e.target.value)}
                                            className="h-9 text-sm"
                                        />
                                    </div>
                                    <Input
                                        placeholder="Description..."
                                        value={newIssue[category]?.description || ''}
                                        onChange={(e) => updateNewIssue(category, 'description', e.target.value)}
                                        className="text-sm"
                                    />
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="w-full h-8 text-xs hover:bg-concept-gold hover:text-white hover:border-concept-gold disabled:opacity-50"
                                        onClick={() => handleAddIssue(category)}
                                        disabled={!newIssue[category]?.description || !newIssue[category]?.type}
                                    >
                                        Confirm & Add
                                    </Button>

                                </div>
                            )}
                        </div>

                    </div>
                ))}
            </div>
        </section>
    );
}
