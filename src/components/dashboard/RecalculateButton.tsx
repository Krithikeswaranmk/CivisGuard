"use client";

import React, { useState, useEffect } from "react";
import { Zap, RefreshCcw, AlertTriangle } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/lib/hooks/useSocket";
import { cn } from "@/lib/utils";

export const RecalculateButton = () => {
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const queryClient = useQueryClient();
    const socket = useSocket();

    const mutation = useMutation({
        mutationFn: async () => {
            const res = await fetch("/api/privacy-score/recalculate", { method: "POST" });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || `Audit failed (${res.status})`);
            }
            return res.json();
        },
        onSuccess: (data) => {
            setError(null);
            if (data.status === "COMPLETED") {
                queryClient.invalidateQueries({ queryKey: ["privacy-score"] });
                queryClient.invalidateQueries({ queryKey: ["privacy-history"] });
                setIsProcessing(false);
            } else {
                setIsProcessing(true);
            }
        },
        onError: (err: any) => {
            console.error("Neural Audit Error:", err);
            setError(err.message || "Unknown error");
            setIsProcessing(false);
            // Auto-clear error after 5s
            setTimeout(() => setError(null), 5000);
        }
    });

    useEffect(() => {
        if (!socket) return;

        const handleUpdate = () => {
            console.log("[Socket] Privacy score updated received");
            queryClient.invalidateQueries({ queryKey: ["privacy-score"] });
            queryClient.invalidateQueries({ queryKey: ["privacy-history"] });
            setIsProcessing(false);
            setError(null);
        };

        socket.on("privacy_score_updated", handleUpdate);
        return () => {
            socket.off("privacy_score_updated", handleUpdate);
        };
    }, [socket, queryClient]);

    return (
        <div className="space-y-2">
            <button
                onClick={() => mutation.mutate()}
                disabled={isProcessing || mutation.isPending}
                aria-label="Recalculate Privacy Score"
                title="Start Deep Scan and Neural Audit"
                className={cn(
                    "relative group w-48 h-12 rounded-xl flex items-center justify-center gap-3 overflow-hidden transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed",
                    error ? "bg-red-900/40 border border-red-500/50 shadow-[0_0_30px_-5px_rgba(239,68,68,0.5)]"
                        : "bg-[#020617] border border-blue-500/30 hover:border-blue-400/80 shadow-[0_0_30px_-5px_rgba(59,130,246,0.3)] hover:shadow-[0_0_50px_-5px_rgba(59,130,246,0.6)]"
                )}
            >
                {/* Scanner sweep effect */}
                {!error && !isProcessing && (
                    <div className="absolute inset-x-0 bottom-0 h-0.5 bg-blue-400 group-hover:h-full group-hover:bg-blue-600/20 group-hover:shadow-[inset_0_-20px_40px_rgba(59,130,246,0.4)] transition-all duration-500 pointer-events-none" />
                )}

                <span className={cn(
                    "relative z-10 text-[10px] font-black tracking-[0.4em] uppercase flex items-center gap-2",
                    error ? "text-red-100" : isProcessing ? "text-purple-300" : "text-blue-100"
                )}>
                    {error ? (
                        <>
                            <AlertTriangle className="w-3 h-3 text-red-500 animate-pulse" />
                            Retry Scan
                        </>
                    ) : isProcessing ? (
                        <>
                            <RefreshCcw className="w-3 h-3 animate-spin text-purple-400" />
                            Auditing
                        </>
                    ) : (
                        <>
                            <Zap className="w-3.5 h-3.5 text-blue-400 group-hover:text-blue-300 transition-colors" />
                            Deep Scan
                        </>
                    )}
                </span>
            </button>
            {error && (
                <p className="text-[9px] text-red-400/80 text-center font-medium tracking-wider animate-pulse">
                    {error}
                </p>
            )}
        </div>
    );
};
