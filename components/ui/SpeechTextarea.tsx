
import React, { useState, useEffect, useRef } from 'react';
import { Textarea } from './Textarea';

interface SpeechTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    onTranscript?: (text: string) => void;
}

export function SpeechTextarea({ label, className = '', value, onChange, ...props }: SpeechTextareaProps) {
    const [isListening, setIsListening] = useState(false);
    const [isSupported, setIsSupported] = useState(false);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            setIsSupported(true);
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;

            recognitionRef.current.onresult = (event: any) => {
                let interimTranscript = '';
                let finalTranscript = '';

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }

                if (finalTranscript) {
                    // Append to existing value
                    const currentValue = String(value || '');
                    // Add space if needed
                    const prefix = currentValue && !currentValue.endsWith(' ') ? ' ' : '';

                    // Trigger native change event simulation for React controlled inputs
                    const newValue = currentValue + prefix + finalTranscript;

                    // We need to call onChange manually
                    if (onChange) {
                        const event = {
                            target: { value: newValue }
                        } as React.ChangeEvent<HTMLTextAreaElement>;
                        onChange(event);
                    }
                }
            };

            recognitionRef.current.onerror = (event: any) => {
                console.error("Speech recognition error", event.error);
                setIsListening(false);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };
        }
    }, [value, onChange]);

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
        } else {
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    return (
        <div className="relative w-full group">
            <Textarea
                value={value}
                onChange={onChange}
                label={label}
                className={className}
                {...props}
            />
            {isSupported && (
                <button
                    type="button"
                    onClick={toggleListening}
                    className={`absolute bottom-2 right-2 p-2 rounded-full transition-all duration-200 ${isListening
                            ? 'bg-red-500 text-white animate-pulse shadow-lg ring-4 ring-red-200'
                            : 'bg-gray-100 text-gray-500 hover:bg-concept-gold hover:text-white'
                        }`}
                    title={isListening ? "Stop Dictation" : "Start Voice Dictation"}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path>
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                        <line x1="12" y1="19" x2="12" y2="23"></line>
                        <line x1="8" y1="23" x2="16" y2="23"></line>
                    </svg>
                </button>
            )}
        </div>
    );
}
