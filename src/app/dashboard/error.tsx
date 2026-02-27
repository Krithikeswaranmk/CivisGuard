"use client";

import { useEffect } from "react";
import { AlertCircle, RefreshCcw } from "lucide-react";

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        console.error("Dashboard Error:", error);
    }, [error]);

    return (
        <div className="h-[70vh] flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-20 h-20 bg-rose-500/10 rounded-full flex items-center justify-center text-rose-500 border border-rose-500/20">
                <AlertCircle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">Dashboard failed to load</h2>
                <p className="text-slate-400 max-w-md mx-auto">
                    We encountered an intelligence synchronization error. This could be due to a connection drop or authentication timeout.
                </p>

                {process.env.NODE_ENV === "development" && (
                    <div className="mt-4 p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl text-left font-mono text-xs text-rose-300 overflow-hidden max-w-xl">
                        {error.message || "Unknown error"}
                    </div>
                )}
            </div>

            <button
                onClick={() => reset()}
                className="flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-slate-200 transition-all"
            >
                <RefreshCcw className="w-4 h-4" />
                Retry Connection
            </button>
        </div>
    );
}
