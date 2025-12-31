
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label?: string;
}

export function Input({ label, className = '', ...props }: InputProps) {
    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium text-concept-black mb-1">
                    {label}
                </label>
            )}
            <input
                className={`flex h-10 w-full rounded-md border border-concept-black/20 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-concept-gold ${className}`}
                {...props}
            />
        </div>
    );
}
