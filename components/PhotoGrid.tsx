"use client";

import React, { useRef } from 'react';
import { Button } from './ui/Button';
import { Textarea } from './ui/Textarea';
import { resizeImage } from '@/lib/utils';

export interface PhotoItem {
    id: string;
    url: string;
    caption: string;
    file?: File;
}

interface Props {
    photos: PhotoItem[];
    onChange: React.Dispatch<React.SetStateAction<PhotoItem[]>>;
}

export function PhotoGrid({ photos, onChange }: Props) {
    const fileInputRef = useRef<HTMLInputElement>(null);



    // ... component start

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const files = Array.from(e.target.files);

            // Create placeholders immediately
            const newPhotos: PhotoItem[] = files.map((file) => ({
                id: Math.random().toString(36).substr(2, 9),
                url: URL.createObjectURL(file),
                caption: 'Generating caption...',
                file: file,
            }));

            // Clear input so same file can be selected again if needed
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }

            // Update UI first
            onChange(prev => [...prev, ...newPhotos]);

            // Process each photo for AI annotation
            for (const photo of newPhotos) {
                try {
                    if (!photo.file) continue;

                    // Resize and compress
                    const base64data = await resizeImage(photo.file);

                    const res = await fetch('/api/ai/annotate', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ image: base64data }),
                    });

                    if (!res.ok) throw new Error(`API Error: ${res.status}`);

                    const data = await res.json();
                    if (data.caption) {
                        onChange(prev => prev.map(p => p.id === photo.id ? { ...p, caption: data.caption } : p));
                    } else {
                        // Empty caption returned (graceful fail), clear the loading text
                        onChange(prev => prev.map(p => p.id === photo.id ? { ...p, caption: '' } : p));
                    }
                } catch (err: any) {
                    console.error("Annotation failed details:", {
                        message: err.message,
                        stack: err.stack,
                        photoId: photo.id
                    });
                    // On failure, clear the "Generating..." text so user can type manually
                    onChange(prev => prev.map(p => p.id === photo.id && p.caption === 'Generating caption...' ? { ...p, caption: '' } : p));
                }
            }
        }
    };

    const updateCaption = (id: string, caption: string) => {
        onChange(
            photos.map((p) => (p.id === id ? { ...p, caption } : p))
        );
    };

    const removePhoto = (id: string) => {
        onChange(photos.filter((p) => p.id !== id));
    };

    // ... helper functions

    return (
        <section>
            <h1 className="text-4xl font-extrabold text-concept-black border-b-4 border-concept-gold pb-2 inline-block mb-8">
                Site Photos
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {photos.map((photo) => (
                    <div key={photo.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm group">
                        <div className="relative aspect-[4/3] w-full bg-gray-100 rounded-lg overflow-hidden mb-3">
                            <img
                                src={photo.url}
                                alt="Site progress"
                                className="w-full h-full object-contain"
                            />
                            <button
                                onClick={() => removePhoto(photo.id)}
                                className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                            >
                                ✕
                            </button>

                            {/* Loading Overlay */}
                            {photo.caption === 'Generating caption...' && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span className="text-white text-xs font-bold uppercase tracking-wider drop-shadow-md">AI Analyzing...</span>
                                    </div>
                                </div>
                            )}

                        </div>
                        <div className="relative">
                            <Textarea
                                value={photo.caption === 'Generating caption...' ? '' : photo.caption}
                                onChange={(e) => updateCaption(photo.id, e.target.value)}
                                placeholder={photo.caption === 'Generating caption...' ? "AI is writing caption..." : "Add caption..."}
                                className={`text-sm resize-none transition-all ${photo.caption === 'Generating caption...' ? 'opacity-50' : 'opacity-100'}`}
                                rows={2}
                                disabled={photo.caption === 'Generating caption...'}
                            />
                            {/* Success Indicator - purely visual if caption was auto-generated? 
                                A bit tricky to track "auto-generated" state without extra props. 
                                For now, the loading spinner disappearing is the feedback. 
                            */}
                        </div>
                    </div>
                ))}

                {/* Upload Button */}
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-[4/3] flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl hover:border-concept-gold hover:bg-concept-cream/50 transition-colors text-gray-500 hover:text-concept-black"
                >
                    <span className="text-4xl mb-2">+</span>
                    <span className="font-bold">Add Photos</span>
                </button>
            </div>

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*"
                multiple
                className="hidden"
            />
        </section>
    );
}
