"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Loader2, FileSearch, Activity, Database, Network } from "lucide-react";
import { cn } from "@/lib/utils";

interface ScanLoadingViewProps {
    onComplete: (result: any) => void;
    jobId: string | null;
}

const STAGES = [
    { id: "identity", label: "Establishing Secure Links", icon: Network, duration: 2000 },
    { id: "ingestion", label: "Ingesting Platform Telemetry", icon: Database, duration: 3000 },
    { id: "interests", label: "Mapping Behavioral Interest Clusters", icon: Activity, duration: 2500 },
    { id: "analysis", label: "Synthesizing Cross-Platform Intelligence", icon: FileSearch, duration: 4000 },
    { id: "report", label: "Finalizing Intelligence Report", icon: CheckCircle2, duration: 1000 },
];

export const ScanLoadingView = ({ onComplete, jobId }: ScanLoadingViewProps) => {
    const [currentStageIndex, setCurrentStageIndex] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isLongRunning, setIsLongRunning] = useState(false);
    const [serverStage, setServerStage] = useState<string | null>(null);

    // Poll backend for job status when jobId is provided
    useEffect(() => {
        if (!jobId) return;
        let cancelled = false;

        const poll = async () => {
            try {
                const res = await fetch(`/api/digital-profile/scan?jobId=${jobId}`);
                const data = await res.json();
                if (cancelled) return;
                if (data?.stage) setServerStage(data.stage);
                if (typeof data?.progress === 'number') setProgress(data.progress);

                // Map server stage to stage index if possible
                if (data.stage?.includes("Connecting")) setCurrentStageIndex(0);
                if (data.stage?.includes("Analyzing") || data.stage?.includes("Mapping") || data.stage?.includes("Google:")) setCurrentStageIndex(1);
                if (data.stage?.includes("Unifying")) setCurrentStageIndex(3);

                // Check for completion: stage 'done', or progress 100 with a result
                if ((data?.stage === 'done' || data?.progress === 100) && data?.result) {
                    setCurrentStageIndex(STAGES.length - 1);
                    setProgress(100);
                    // Short delay for the final animation
                    setTimeout(() => onComplete(data.result), 600);
                    return;
                }

                if (data?.stage === 'failed') {
                    onComplete({ error: data.error || 'Scan failed' });
                    return;
                }
            } catch (e) {
                // network error -> show long running
                setIsLongRunning(true);
            }
            setTimeout(poll, 1200);
        };

        poll();

        return () => { cancelled = true; };
    }, [jobId, onComplete]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden bg-[#020617]">
            {/* Ambient Animated Core */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/5 blur-[100px] rounded-full animate-pulse-slow pointer-events-none" />
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20 pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-xl w-full relative z-10 flex flex-col items-center"
            >
                <div className="relative w-24 h-24 mb-10 flex items-center justify-center">
                    <motion.div
                        initial={{ rotate: 0 }}
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-0 border-[2px] border-dashed border-blue-500/30 rounded-full"
                    />
                    <motion.div
                        initial={{ rotate: 0 }}
                        animate={{ rotate: -360 }}
                        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-2 border-[1px] border-sky-400/50 rounded-full"
                    />
                    <FileSearch className="w-10 h-10 text-blue-400 animate-pulse drop-shadow-[0_0_15px_rgba(96,165,250,0.8)]" />
                </div>

                <h2 className="text-3xl font-black text-white uppercase tracking-widest mb-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">
                    Fetching Digital Profile
                </h2>
                <p className="text-slate-400 text-sm font-mono tracking-widest mb-12 text-center">
                    Processing deep telemetry. Only authorized data is analyzed.
                </p>

                {/* Main Progress Bar */}
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-6 relative">
                    <motion.div
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 via-sky-400 to-indigo-500 shadow-[0_0_20px_rgba(56,189,248,0.5)] rounded-full"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="flex justify-between w-full text-xs font-mono font-bold text-slate-500 mb-12">
                    <span>INIT</span>
                    <span className="text-sky-400">{Math.floor(progress)}%</span>
                </div>

                {/* Stage List */}
                <div className="w-full flex flex-col gap-4">
                    {STAGES.map((stage, idx) => {
                        const isActive = idx === currentStageIndex;
                        const isDone = idx < currentStageIndex;
                        const isPending = idx > currentStageIndex;

                        return (
                            <div
                                key={stage.id}
                                className={cn(
                                    "flex items-center gap-4 p-4 rounded-xl border transition-all duration-500",
                                    isActive ? "bg-blue-500/10 border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.1)] translate-x-2" :
                                        isDone ? "bg-white/[0.02] border-white/5 opacity-50" :
                                            "bg-transparent border-transparent opacity-30"
                                )}
                            >
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border border-white/5 bg-[#020617]">
                                    {isDone ? (
                                        <CheckCircle2 className="w-4 h-4 text-emerald-500 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                                    ) : isActive ? (
                                        <Loader2 className="w-4 h-4 text-blue-400 animate-spin drop-shadow-[0_0_10px_rgba(96,165,250,0.8)]" />
                                    ) : (
                                        <stage.icon className="w-4 h-4 text-slate-500" />
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <span className={cn(
                                        "text-xs font-bold uppercase tracking-widest transition-colors duration-300",
                                        isActive ? "text-blue-300 drop-shadow-[0_0_5px_rgba(147,197,253,0.5)]" :
                                            isDone ? "text-slate-400 text-strikethrough" :
                                                "text-slate-600"
                                    )}>
                                        {stage.label}
                                    </span>
                                    {isActive && (
                                        <motion.span
                                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                                            className="text-[9px] font-mono text-blue-500/80 uppercase mt-1"
                                        >
                                            Processing Sequence {idx + 1}...
                                        </motion.span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <AnimatePresence>
                    {isLongRunning && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mt-8 text-[10px] font-bold text-orange-400 uppercase tracking-widest flex items-center gap-2"
                        >
                            <Loader2 className="w-3 h-3 animate-spin" /> Deep scan requiring extended analysis window...
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
};
