"use client";

import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';

export interface ChecklistItem {
    id: string;
    text: string;
    isChecked: boolean;
}

interface Props {
    items: ChecklistItem[];
    onChange: (items: ChecklistItem[]) => void;
}

const SUGGESTED_ITEMS = [
    'Site Secure',
    'Signage Up',
    'PPE Worn',
    'Inductions Complete',
    'Amenities Clean',
    'First Aid Kit Stocked',
    'Fire Extinguisher Checks',
    'Scaffold Tagged',
    'Electrical Test & Tag',
    'Sediment Control',
    'Waste Management',
    'Noise Control'
];

export function ChecklistSection({ items, onChange }: Props) {
    const [newItemText, setNewItemText] = useState('');

    const handleToggle = (id: string) => {
        onChange(
            items.map((item) =>
                item.id === id ? { ...item, isChecked: !item.isChecked } : item
            )
        );
    };

    const handleAddItem = (text: string) => {
        if (!text.trim()) return;
        // Prevent duplicates
        if (items.some(i => i.text.toLowerCase() === text.toLowerCase())) return;

        onChange([
            ...items,
            { id: Math.random().toString(36).substr(2, 9), text, isChecked: true }
        ]);
        setNewItemText('');
    };

    const handleRemove = (id: string) => {
        onChange(items.filter(i => i.id !== id));
    }

    const handleSuggestedClick = (text: string) => {
        // Toggle logic for suggested chips: if exists, remove. If not, add.
        const exists = items.find(i => i.text === text);
        if (exists) {
            handleRemove(exists.id);
        } else {
            handleAddItem(text);
        }
    };

    return (
        <section>
            <h1 className="text-4xl font-extrabold text-concept-black border-b-4 border-concept-gold pb-2 inline-block mb-8">
                Site Checklist
            </h1>

            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                {/* Quick Select Chips */}
                <div className="mb-6">
                    <p className="text-xs font-bold text-gray-500 uppercase mb-3">Quick Select</p>
                    <div className="flex flex-wrap gap-2">
                        {SUGGESTED_ITEMS.map(item => {
                            const isSelected = items.some(i => i.text === item);
                            return (
                                <button
                                    key={item}
                                    onClick={() => handleSuggestedClick(item)}
                                    className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${isSelected
                                        ? 'bg-concept-black text-white border-concept-black'
                                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    {isSelected ? '✓ ' : '+ '}{item}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Active Checklist */}
                <div className="space-y-3 mb-6">
                    {items.length === 0 && <p className="text-gray-400 italic text-sm">No items selected.</p>}
                    {items.map((item) => (
                        <div key={item.id} className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg group">
                            <input
                                type="checkbox"
                                checked={item.isChecked}
                                onChange={() => handleToggle(item.id)}
                                className="w-5 h-5 rounded border-gray-300 text-concept-gold focus:ring-concept-gold"
                            />
                            <span className={`flex-1 text-sm ${item.isChecked ? 'text-concept-black font-medium' : 'text-gray-500 line-through'}`}>
                                {item.text}
                            </span>
                            <button
                                onClick={() => handleRemove(item.id)}
                                className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                title="Remove item"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>

                {/* Manual Add */}
                <div className="flex gap-2">
                    <Input
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        placeholder="Add custom item..."
                        className="text-sm"
                        onKeyDown={(e) => e.key === 'Enter' && handleAddItem(newItemText)}
                    />
                    <Button onClick={() => handleAddItem(newItemText)} variant="secondary">Add</Button>
                </div>
            </div>
        </section>
    );
}
