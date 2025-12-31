"use client";

import { useState } from "react";
import { login, loginWithMonday } from "@/app/actions/auth";

export default function LoginPage() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (formData: FormData) => {
        setLoading(true);
        setError("");

        const result = await login(formData);

        if (result?.error) {
            setError(result.error);
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-concept-cream p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-lg shadow-xl border border-gray-100">
                <div className="text-center mb-8">
                    <img
                        src="/concept-logo.png"
                        alt="Concept Build"
                        className="h-16 mx-auto mb-4"
                    />
                    <h1 className="text-xl font-semibold text-concept-black">
                        Client Portal Access
                    </h1>
                    <p className="text-gray-500 text-sm mt-2">
                        Please enter your access code to view reports.
                    </p>
                </div>

                <form action={handleSubmit} className="space-y-6">
                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-gray-700 mb-2"
                        >
                            Access Code
                        </label>
                        <input
                            type="password"
                            name="password"
                            id="password"
                            required
                            className="w-full px-4 py-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-concept-gold focus:border-transparent transition-all"
                            placeholder="Enter code..."
                        />
                    </div>

                    {error && (
                        <div className="text-red-500 text-sm text-center bg-red-50 p-2 rounded">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-concept-gold text-white py-3 px-4 rounded-md font-medium hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-concept-gold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Verifying..." : "Access Portal"}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-gray-100">
                    <p className="text-center text-xs text-gray-400 mb-4 uppercase tracking-wider font-semibold">
                        Internal Team Access
                    </p>
                    <form action={loginWithMonday}>
                        <button
                            type="submit"
                            className="w-full bg-[#FAFBFC] text-[#323338] border border-[#C3C6D4] hover:bg-[#E6E9EF] py-3 px-4 rounded-md font-medium transition-colors flex items-center justify-center gap-2"
                        >
                            {/* Monday.com Logo Icon */}
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect width="20" height="20" rx="4" fill="#00C875" />
                                <path d="M10.19 14.7H12.61V9.45L13.88 12.06L14.73 11.23L12.75 6.3H9.72L7.38 11.16L8.25 12.02L9.57 9.45V14.7H10.19Z" fill="white" />
                                <path d="M4.5 14.7H6.92V9.45L4.5 9.45V14.7Z" fill="white" />
                                <path d="M14.5 14.7H16.92V9.45L14.5 9.45V14.7Z" fill="white" />
                            </svg>
                            Login with Monday.com
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
