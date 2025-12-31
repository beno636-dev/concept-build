
import React from 'react';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
}

export function Textarea({ label, className = '', ...props }: TextareaProps) {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium text-concept-black mb-1">
                    {label}
                </label>
            )}
            <textarea
                className={`flex min-h-[80px] w-full rounded-md border border-concept-black/20 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-concept-gold ${className}`}
                {...props}
            />
        </div>
    );
}
