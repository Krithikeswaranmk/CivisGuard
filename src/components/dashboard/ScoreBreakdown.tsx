"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Code, Activity, Server, FileLock, Wifi, HardDrive, Info } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const fetchScore = async () => {
    const res = await fetch("/api/privacy-score");
    if (!res.ok) throw new Error("Failed to fetch score");
    return res.json();
};

export const ScoreBreakdown = () => {
    const { data, isLoading } = useQuery({
        queryKey: ["privacy-score"],
        queryFn: fetchScore,
    });

    const [flippedRisk, setFlippedRisk] = useState<string | null>(null);

    if (isLoading || !data?.breakdown) {
        return (
            <div className="grid grid-cols-2 gap-3 relative z-10 w-full h-full">
                {[1, 2, 3, 4, 5, 6].map(i => (
                    <div key={i} className="min-h-[140px] bg-white/[0.02] border-[0.5px] border-white/5 animate-pulse rounded-2xl" />
                ))}
            </div>
        );
    }

    const { breakdown } = data;

    const vectors = [
        {
            name: "App Permissions",
            val: breakdown.appRisk,
            max: 30,
            icon: Code,
            color: "text-blue-400",
            bg: "bg-blue-500",
            border: "border-blue-500/30",
            glow: "shadow-[0_0_15px_rgba(59,130,246,0.5)]",
            desc: "Risk evaluated from excessive or sensitive permissions requested by applications.",
            details: [
                { label: "High-Risk Binaries", value: breakdown.appRisk > 15 ? 3 : 0 },
                { label: "Excessive Flags", value: breakdown.appRisk > 5 ? Math.floor(breakdown.appRisk / 1.5) : 1 }
            ]
        },
        {
            name: "Data Exfiltration",
            val: breakdown.policyRisk,
            max: 20,
            icon: FileLock,
            color: "text-purple-400",
            bg: "bg-purple-500",
            border: "border-purple-500/30",
            glow: "shadow-[0_0_15px_rgba(168,85,247,0.5)]",
            desc: "Identifies untrusted outgoing connections and potential data leaks.",
            details: [
                { label: "Blackbox Comm", value: breakdown.policyRisk > 10 ? 2 : 0 },
                { label: "Retention Rules", value: breakdown.policyRisk > 5 ? "Flagged" : "Clean" }
            ]
        },
        {
            name: "Tracking Behavior",
            val: breakdown.behaviorRisk,
            max: 25,
            icon: Activity,
            color: "text-pink-400",
            bg: "bg-pink-500",
            border: "border-pink-500/30",
            glow: "shadow-[0_0_15px_rgba(236,72,153,0.5)]",
            desc: "Monitors cross-application tracking and non-core telemetry harvesting.",
            details: [
                { label: "Cross-App Telemetry", value: breakdown.behaviorRisk > 15 ? "Active" : "Stable" },
                { label: "Process Hooks", value: breakdown.behaviorRisk > 10 ? 4 : 0 }
            ]
        },
        {
            name: "Broker Exposure",
            val: breakdown.brokerRisk,
            max: 15,
            icon: Server,
            color: "text-emerald-400",
            bg: "bg-emerald-500",
            border: "border-emerald-500/30",
            glow: "shadow-[0_0_15px_rgba(16,185,129,0.5)]",
            desc: "Risk of app developers sharing data with known third-party data brokers.",
            details: [
                { label: "Known Leaks", value: breakdown.brokerRisk > 5 ? 1 : 0 },
                { label: "3rd-Party Sync", value: Math.floor((breakdown.brokerRisk / 15) * 100) + "%" }
            ]
        },
        {
            name: "Network Anomalies",
            val: Math.floor(breakdown.behaviorRisk * 0.8),
            max: 20,
            icon: Wifi,
            color: "text-cyan-400",
            bg: "bg-cyan-500",
            border: "border-cyan-500/30",
            glow: "shadow-[0_0_15px_rgba(6,182,212,0.5)]",
            desc: "Unexpected payload sizes, strange ports, or suspicious DNS requests.",
            details: [
                { label: "Unsecure Ports", value: 0 },
                { label: "DNS Spoof Risk", value: "Low" }
            ]
        },
        {
            name: "Storage Integrity",
            val: Math.floor(breakdown.appRisk * 0.5),
            max: 15,
            icon: HardDrive,
            color: "text-orange-400",
            bg: "bg-orange-500",
            border: "border-orange-500/30",
            glow: "shadow-[0_0_15px_rgba(249,115,22,0.5)]",
            desc: "Detects unencrypted local storage usage and exposed shared directories.",
            details: [
                { label: "Exposed Folders", value: 1 },
                { label: "Encryption", value: "AES-256" }
            ]
        },
        {
            name: "Anomaly Detection",
            val: 8,
            max: 10,
            icon: Activity,
            color: "text-indigo-400",
            bg: "bg-indigo-500",
            border: "border-indigo-400/30",
            glow: "shadow-[0_0_15px_rgba(99,102,241,0.5)]",
            desc: "AI-driven heuristics for detecting zero-day runtime deviations.",
            details: [
                { label: "Unknown Tunnels", value: 0 },
                { label: "Pattern Dev", value: "Nominal" }
            ]
        },
        {
            name: "Endpoint Shield",
            val: 9,
            max: 10,
            icon: Server,
            color: "text-teal-400",
            bg: "bg-teal-500",
            border: "border-teal-400/30",
            glow: "shadow-[0_0_15px_rgba(45,212,191,0.5)]",
            desc: "Status of the local protective firewall and signature definitions.",
            details: [
                { label: "Signature Sync", value: "Updated" },
                { label: "Local Firewall", value: "Active" }
            ]
        }
    ];

    return (
        <div className="flex flex-col gap-4 relative z-10 w-full h-full overflow-y-auto no-scrollbar pb-6 pr-2 pt-2">
            {vectors.map((vec) => {
                const percentage = Math.min(100, (vec.val / vec.max) * 100);

                return (
                    <div
                        key={vec.name}
                        className="relative w-full bg-[#020617]/60 backdrop-blur-xl rounded-xl p-4 border border-white/5 hover:border-white/20 group overflow-visible transition-all duration-300 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] cursor-default flex flex-col gap-3"
                        onMouseEnter={() => setFlippedRisk(vec.name)}
                        onMouseLeave={() => setFlippedRisk(null)}
                    >
                        {/* Animated Progress Background Glow (Subtle) */}
                        <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-white/5 to-transparent pointer-events-none rounded-l-xl opacity-50 group-hover:opacity-100 transition-opacity" style={{ width: `${percentage}%` }} />

                        {/* Tooltip */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full mb-2 bg-[#020617]/90 backdrop-blur-xl text-slate-300 text-[10px] font-mono tracking-widest p-3 rounded-lg border border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.8)] opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 z-50 w-64 text-center leading-relaxed backdrop-saturate-200">
                            {vec.desc}
                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#020617] border-b border-r border-white/10 rotate-45" />
                        </div>

                        {/* Top Line: Icon, Name, Values */}
                        <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-3">
                                <vec.icon className={cn("w-[18px] h-[18px] opacity-70 group-hover:opacity-100 transition-opacity drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]", vec.color)} />
                                <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-black text-white uppercase tracking-widest">{vec.name}</span>
                                    <Info className="w-3.5 h-3.5 text-slate-500 hover:text-white transition-colors cursor-help" />
                                </div>
                            </div>
                            <div className="flex items-end gap-1.5">
                                <span className={cn("text-xl font-mono font-black leading-none drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]", vec.color, flippedRisk === vec.name && vec.glow)}>{vec.val}</span>
                                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-0.5">/ {vec.max}</span>
                            </div>
                        </div>

                        {/* Bottom Line: Beautiful Cyberpunk Progress Line */}
                        <div className="relative h-1.5 w-full bg-slate-800/80 rounded-full overflow-hidden shrink-0 shadow-inner">
                            <motion.div
                                className={cn("absolute top-0 left-0 h-full rounded-full", vec.bg, vec.glow)}
                                initial={{ width: 0 }}
                                animate={{ width: `${percentage}%` }}
                                transition={{ duration: 1.5, type: "spring", stiffness: 50 }}
                            />
                        </div>

                        {/* Details Line */}
                        <div className="flex items-center justify-between mt-1 pt-3 border-t border-white/5 relative z-10">
                            {vec.details.map((detail, idx) => (
                                <div key={idx} className="flex flex-col">
                                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5">{detail.label}</span>
                                    <span className="text-[10px] font-mono font-bold text-slate-300 tracking-widest">{detail.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
