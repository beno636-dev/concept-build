
import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
}

export function Button({
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}: ButtonProps) {
    const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-concept-gold disabled:pointer-events-none disabled:opacity-50";

    const variants = {
        primary: "bg-concept-black text-concept-cream hover:bg-black/90 shadow-sm",
        secondary: "bg-concept-gold text-white hover:bg-[#c5a028] shadow-sm",
        outline: "border border-concept-black text-concept-black hover:bg-concept-black hover:text-concept-cream",
        ghost: "hover:bg-concept-black/5 text-concept-black",
    };

    const sizes = {
        sm: "h-8 px-3 text-xs",
        md: "h-10 px-4 py-2",
        lg: "h-12 px-8 text-lg",
    };

    return (
        <button
            className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
