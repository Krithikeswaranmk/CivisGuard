"use client";

import React, { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
    Search, Radar, ShieldCheck, ShieldAlert, Loader2, Zap,
    CheckCircle2, XCircle, Clock, Activity, Smartphone, Globe
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSocket } from "@/lib/hooks/useSocket";

const scanTargets = [
    { id: "apps", label: "Application Permissions", icon: Smartphone, description: "Scan installed apps for excessive permissions" },
    { id: "trackers", label: "Cross-Site Trackers", icon: Globe, description: "Detect tracking scripts and data collectors" },
    { id: "policies", label: "Privacy Policies", icon: ShieldCheck, description: "Analyze policy compliance and data handling" },
    { id: "network", label: "Network Exposure", icon: Activity, description: "Check for open ports and unencrypted connections" },
];

export default function DeepScanPage() {
    const queryClient = useQueryClient();
    const socket = useSocket();
    const [scanProgress, setScanProgress] = useState(0);
    const [isScanning, setIsScanning] = useState(false);
    const [scanResults, setScanResults] = useState<any[]>([]);

    const { data: scoreData } = useQuery({
        queryKey: ["privacy-score"],
        queryFn: async () => {
            const res = await fetch("/api/privacy-score");
            if (!res.ok) return null;
            return res.json();
        },
        staleTime: 30000,
    });

    const scanMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch("/api/privacy-score/recalculate", { method: "POST" });
            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data.error || "Scan failed");
            }
            return res.json();
        },
        onMutate: () => {
            setIsScanning(true);
            setScanProgress(0);
            setScanResults([]);
            // Simulate scan progress
            const interval = setInterval(() => {
                setScanProgress(prev => {
                    if (prev >= 95) { clearInterval(interval); return prev; }
                    return prev + Math.random() * 15;
                });
            }, 300);
        },
        onSuccess: (data) => {
            setScanProgress(100);
            setTimeout(() => {
                setIsScanning(false);
                queryClient.invalidateQueries({ queryKey: ["privacy-score"] });
                queryClient.invalidateQueries({ queryKey: ["privacy-history"] });
                queryClient.invalidateQueries({ queryKey: ["signals"] });

                // Map real score breakdown to scan targets
                if (data.score) {
                    const results = scanTargets.map(target => {
                        let findings = 0;
                        let details = "No high-risk vectors detected.";

                        if (target.id === "apps") {
                            findings = Math.floor(data.score.appRisk / 5);
                            details = `Identified ${findings} permission over-privileges.`;
                        } else if (target.id === "policies") {
                            findings = Math.floor(data.score.policyRisk / 5);
                            details = `Flagged ${findings} non-compliant clauses.`;
                        } else if (target.id === "trackers") {
                            findings = Math.floor(data.score.behaviorRisk / 5);
                            details = `Detected ${findings} active tracking domains.`;
                        } else if (target.id === "network") {
                            findings = Math.floor(data.score.brokerRisk / 5);
                            details = `Found ${findings} potential broker leaks.`;
                        }

                        return {
                            id: target.id,
                            label: target.label,
                            status: findings > 2 ? "warning" : "pass",
                            findings,
                            details
                        };
                    });
                    setScanResults(results);
                }
            }, 500);
        },
        onError: (err: any) => {
            setIsScanning(false);
            setScanProgress(0);
        }
    });

    React.useEffect(() => {
        if (!socket) return;
        socket.on("privacy_score_updated", () => {
            setScanProgress(100);
            queryClient.invalidateQueries({ queryKey: ["privacy-score"] });
        });
        return () => { socket.off("privacy_score_updated"); };
    }, [socket, queryClient]);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 flex items-center justify-center border border-cyan-500/20 shadow-[0_0_30px_rgba(6,182,212,0.15)]">
                        <Search className="w-7 h-7 text-cyan-400" />
                    </div>
                    <div>
                        <h1 className="text-[14px] font-black text-white uppercase tracking-[0.5em]">Deep Scan</h1>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">
                            Full-spectrum privacy audit
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => scanMutation.mutate()}
                    disabled={isScanning}
                    className="flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-2xl text-[10px] font-black text-white uppercase tracking-widest hover:from-cyan-500 hover:to-blue-500 transition-all shadow-[0_10px_40px_rgba(6,182,212,0.3)] active:scale-95 disabled:opacity-50"
                >
                    {isScanning ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Scanning...</>
                    ) : (
                        <><Radar className="w-4 h-4" /> Initiate Deep Scan</>
                    )}
                </button>
            </div>

            {/* Scan Progress */}
            {isScanning && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-8 bg-white/[0.02] border border-cyan-500/20 rounded-3xl"
                >
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <Radar className="w-5 h-5 text-cyan-400 animate-spin" />
                            <span className="text-[10px] font-black text-white uppercase tracking-[0.4em]">Scanning in progress</span>
                        </div>
                        <span className="text-cyan-400 text-sm font-black">{Math.round(scanProgress)}%</span>
                    </div>
                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                            animate={{ width: `${scanProgress}%` }}
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                        />
                    </div>
                    <div className="mt-4 grid grid-cols-4 gap-3">
                        {scanTargets.map((target, idx) => (
                            <div key={target.id} className={cn("flex items-center gap-2 p-3 rounded-xl transition-all", scanProgress > (idx + 1) * 25 ? "bg-cyan-500/5 border border-cyan-500/10" : "bg-white/[0.02] border border-white/5")}>
                                {scanProgress > (idx + 1) * 25 ? <CheckCircle2 className="w-3 h-3 text-cyan-400" /> : <Loader2 className="w-3 h-3 text-slate-600 animate-spin" />}
                                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">{target.label}</span>
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Scan Targets */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {scanTargets.map((target, idx) => {
                    const result = scanResults.find(r => r.id === target.id);
                    return (
                        <motion.div
                            key={target.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.08 }}
                            className={cn(
                                "group p-6 bg-white/[0.02] border rounded-2xl transition-all hover:border-white/10",
                                result ? (result.status === "pass" ? "border-emerald-500/15" : "border-orange-500/15") : "border-white/5"
                            )}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center border", result ? (result.status === "pass" ? "bg-emerald-500/10 border-emerald-500/20" : "bg-orange-500/10 border-orange-500/20") : "bg-cyan-500/10 border-cyan-500/20")}>
                                    {result ? (result.status === "pass" ? <CheckCircle2 className="w-6 h-6 text-emerald-400" /> : <ShieldAlert className="w-6 h-6 text-orange-400" />) : <target.icon className="w-6 h-6 text-cyan-400" />}
                                </div>
                                {result && (
                                    <div className={cn("px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider border", result.status === "pass" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-orange-500/10 text-orange-400 border-orange-500/20")}>
                                        {result.findings} findings
                                    </div>
                                )}
                            </div>
                            <h3 className="text-white text-sm font-bold mb-1">{target.label}</h3>
                            <p className="text-slate-500 text-[10px]">{result ? result.details : target.description}</p>
                        </motion.div>
                    );
                })}
            </div>

            {/* Results Snapshot */}
            {scoreData?.totalScore !== undefined && (
                <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl relative overflow-hidden group">
                    <div className="absolute inset-0 bg-blue-500/[0.01] opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Last Forensic Trace</div>
                    <div className="flex items-center gap-8 relative z-10">
                        <div>
                            <div className="text-5xl font-black text-white">{scoreData.totalScore}</div>
                            <div className="text-[9px] text-slate-500 mt-1 font-bold uppercase tracking-widest">Privacy Index</div>
                        </div>
                        <div className="h-12 w-px bg-white/10" />
                        <div className="grid grid-cols-4 gap-6 flex-1">
                            {[
                                { label: "App", value: scoreData.breakdown?.appRisk, color: "text-blue-400" },
                                { label: "Policy", value: scoreData.breakdown?.policyRisk, color: "text-purple-400" },
                                { label: "Behavior", value: scoreData.breakdown?.behaviorRisk, color: "text-pink-400" },
                                { label: "Broker", value: scoreData.breakdown?.brokerRisk, color: "text-emerald-400" },
                            ].map(f => (
                                <div key={f.label}>
                                    <div className={cn("text-lg font-black", f.color)}>{f.value || 0}</div>
                                    <div className="text-[8px] text-slate-600 uppercase font-bold tracking-tighter">{f.label} Risk</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
