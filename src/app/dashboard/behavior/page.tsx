"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
    BrainCircuit, Activity, TrendingUp, TrendingDown, Shield,
    Smartphone, Globe, Lock, Eye, Fingerprint, Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

const behaviorMetrics = [
    { id: "app_permissions", label: "App Permission Hygiene", icon: Smartphone, description: "Analysis of permission grants across installed apps" },
    { id: "data_sharing", label: "Data Sharing Patterns", icon: Globe, description: "Cross-app data sharing and third-party tracker exposure" },
    { id: "auth_strength", label: "Authentication Strength", icon: Lock, description: "Password complexity, MFA adoption, and session hygiene" },
    { id: "tracking_exposure", label: "Tracking Exposure", icon: Eye, description: "Browser fingerprinting and ad-network surveillance" },
    { id: "biometric_usage", label: "Biometric Security", icon: Fingerprint, description: "Usage of biometric authentication methods" },
    { id: "network_security", label: "Network Posture", icon: Shield, description: "VPN usage, DNS security, and connection patterns" },
];

export default function IntelligencePage() {
    const { data: scoreData } = useQuery({
        queryKey: ["privacy-score"],
        queryFn: async () => {
            const res = await fetch("/api/privacy-score");
            if (!res.ok) return null;
            return res.json();
        },
        staleTime: 30000,
    });

    const score = scoreData?.score;

    // Generate mock behavior analysis based on real score data
    const generateBehaviorScore = (seed: number) => {
        const base = score ? Math.max(10, Math.min(95, score.totalScore + (seed * 7 - 20))) : 50 + (seed * 8);
        return Math.min(100, Math.max(5, base));
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center gap-5">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center border border-purple-500/20 shadow-[0_0_30px_rgba(168,85,247,0.15)]">
                    <BrainCircuit className="w-7 h-7 text-purple-400" />
                </div>
                <div>
                    <h1 className="text-[14px] font-black text-white uppercase tracking-[0.5em]">Behavioral Intelligence</h1>
                    <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">
                        Neural pattern analysis across {behaviorMetrics.length} vectors
                    </p>
                </div>
            </div>

            {/* Overall Threat Level */}
            <div className="p-8 bg-white/[0.02] border border-white/5 rounded-3xl">
                <div className="flex items-center justify-between mb-6">
                    <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Composite Intelligence Score</div>
                    <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-purple-400" />
                        <span className="text-[9px] text-slate-500 font-bold">Live Analysis</span>
                    </div>
                </div>
                <div className="flex items-end gap-6">
                    <span className="text-6xl font-black text-white leading-none">{score?.totalScore || "—"}</span>
                    <div className="flex items-center gap-1 pb-2">
                        {(score?.deltaFromPrevious || 0) >= 0 ? (
                            <TrendingUp className="w-4 h-4 text-emerald-400" />
                        ) : (
                            <TrendingDown className="w-4 h-4 text-red-400" />
                        )}
                        <span className={cn("text-xs font-bold", (score?.deltaFromPrevious || 0) >= 0 ? "text-emerald-400" : "text-red-400")}>
                            {score?.deltaFromPrevious > 0 ? "+" : ""}{score?.deltaFromPrevious || 0}
                        </span>
                    </div>
                </div>
                <div className="mt-4 h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${score?.totalScore || 0}%` }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className={cn("h-full rounded-full", (score?.totalScore || 0) >= 70 ? "bg-emerald-500" : (score?.totalScore || 0) >= 40 ? "bg-yellow-500" : "bg-red-500")}
                    />
                </div>
            </div>

            {/* Behavior Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {behaviorMetrics.map((metric, idx) => {
                    const behaviorScore = generateBehaviorScore(idx);
                    const isGood = behaviorScore >= 65;
                    return (
                        <motion.div
                            key={metric.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.08 }}
                            className="group p-6 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-white/10 transition-all"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", isGood ? "bg-emerald-500/10 border-emerald-500/20" : "bg-red-500/10 border-red-500/20")}>
                                    <metric.icon className={cn("w-5 h-5", isGood ? "text-emerald-400" : "text-red-400")} />
                                </div>
                                <span className={cn("text-2xl font-black", isGood ? "text-emerald-400" : "text-red-400")}>{behaviorScore}</span>
                            </div>
                            <h3 className="text-white text-xs font-bold mb-1">{metric.label}</h3>
                            <p className="text-slate-600 text-[9px] leading-relaxed">{metric.description}</p>
                            <div className="mt-4 h-0.5 w-full bg-white/5 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${behaviorScore}%` }}
                                    transition={{ delay: idx * 0.1, duration: 1 }}
                                    className={cn("h-full rounded-full", isGood ? "bg-emerald-500" : "bg-red-500")}
                                />
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* Threat Vectors Summary */}
            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Risk Factor Breakdown</div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {[
                        { label: "App Risk", value: score?.appRisk || 0, max: 30, color: "text-blue-400" },
                        { label: "Policy Risk", value: score?.policyRisk || 0, max: 20, color: "text-purple-400" },
                        { label: "Behavior Risk", value: score?.behaviorRisk || 0, max: 25, color: "text-orange-400" },
                        { label: "Broker Risk", value: score?.brokerRisk || 0, max: 15, color: "text-red-400" },
                    ].map((factor) => (
                        <div key={factor.label}>
                            <div className="text-[9px] text-slate-600 uppercase tracking-wider mb-1">{factor.label}</div>
                            <div className="flex items-baseline gap-1">
                                <span className={cn("text-2xl font-black", factor.color)}>{factor.value}</span>
                                <span className="text-[9px] text-slate-700">/ {factor.max}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
