"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
    Lightbulb, Shield, ShieldCheck, Lock, Eye, Smartphone,
    Globe, Key, Wifi, ArrowRight, CheckCircle2, AlertTriangle, Zap
} from "lucide-react";
import { cn } from "@/lib/utils";

const recommendations = [
    {
        id: "mfa",
        title: "Enable Multi-Factor Authentication",
        description: "Add an extra layer of security to your accounts by enabling MFA on all sensitive services.",
        icon: Key,
        priority: "HIGH",
        category: "Authentication",
        impact: "+12 score",
        effort: "Easy",
    },
    {
        id: "permissions",
        title: "Review App Permissions",
        description: "Several apps have excessive permissions. Revoke camera and microphone access for apps that don't need them.",
        icon: Smartphone,
        priority: "HIGH",
        category: "App Security",
        impact: "+8 score",
        effort: "Medium",
    },
    {
        id: "vpn",
        title: "Enable VPN on Public Networks",
        description: "Your network traffic is unencrypted on public WiFi. Use a trusted VPN to protect your data in transit.",
        icon: Wifi,
        priority: "MEDIUM",
        category: "Network",
        impact: "+6 score",
        effort: "Easy",
    },
    {
        id: "trackers",
        title: "Block Cross-Site Trackers",
        description: "Enable browser privacy features to block third-party tracking cookies and fingerprinting scripts.",
        icon: Eye,
        priority: "MEDIUM",
        category: "Tracking",
        impact: "+5 score",
        effort: "Easy",
    },
    {
        id: "passwords",
        title: "Strengthen Weak Passwords",
        description: "3 of your accounts use passwords shorter than 12 characters. Consider using a password manager.",
        icon: Lock,
        priority: "CRITICAL",
        category: "Authentication",
        impact: "+15 score",
        effort: "Medium",
    },
    {
        id: "data-brokers",
        title: "Opt Out of Data Brokers",
        description: "Your information was found on 5 data broker sites. Submit removal requests to protect your identity.",
        icon: Globe,
        priority: "LOW",
        category: "Data Privacy",
        impact: "+3 score",
        effort: "Hard",
    },
];

const priorityConfig: Record<string, { color: string; bg: string; border: string }> = {
    CRITICAL: { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
    HIGH: { color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20" },
    MEDIUM: { color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20" },
    LOW: { color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
};

export default function InsightsPage() {
    const { data: scoreData } = useQuery({
        queryKey: ["privacy-score"],
        queryFn: async () => {
            const res = await fetch("/api/privacy-score");
            if (!res.ok) return null;
            return res.json();
        },
        staleTime: 30000,
    });

    const [completed, setCompleted] = React.useState<Set<string>>(new Set());

    const sorted = [...recommendations].sort((a, b) => {
        const order = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
        return (order[a.priority as keyof typeof order] || 3) - (order[b.priority as keyof typeof order] || 3);
    });

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20 shadow-[0_0_30px_rgba(250,204,21,0.15)]">
                        <Lightbulb className="w-7 h-7 text-yellow-400" />
                    </div>
                    <div>
                        <h1 className="text-[14px] font-black text-white uppercase tracking-[0.5em]">Privacy Insights</h1>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">
                            {recommendations.length} recommendations • {completed.size} completed
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 px-5 py-3 bg-white/[0.02] border border-white/5 rounded-2xl">
                    <Zap className="w-4 h-4 text-yellow-400" />
                    <span className="text-[10px] font-black text-white uppercase tracking-wider">
                        Potential gain: +{recommendations.filter(r => !completed.has(r.id)).reduce((s, r) => s + parseInt(r.impact), 0)} pts
                    </span>
                </div>
            </div>

            {/* Progress */}
            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Improvement Progress</span>
                    <span className="text-[10px] font-bold text-white">{completed.size}/{recommendations.length}</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(completed.size / recommendations.length) * 100}%` }}
                        className="h-full bg-gradient-to-r from-yellow-500 to-emerald-500 rounded-full"
                    />
                </div>
            </div>

            {/* Recommendations */}
            <div className="space-y-3">
                {sorted.map((rec, idx) => {
                    const config = priorityConfig[rec.priority] || priorityConfig.LOW;
                    const isDone = completed.has(rec.id);
                    return (
                        <motion.div
                            key={rec.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className={cn(
                                "group flex items-center gap-5 p-5 bg-white/[0.02] border rounded-2xl transition-all cursor-pointer hover:border-white/10",
                                isDone ? "border-emerald-500/15 opacity-60" : "border-white/5"
                            )}
                            onClick={() => setCompleted(prev => {
                                const next = new Set(prev);
                                isDone ? next.delete(rec.id) : next.add(rec.id);
                                return next;
                            })}
                        >
                            <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border shrink-0", isDone ? "bg-emerald-500/10 border-emerald-500/20" : `${config.bg} ${config.border}`)}>
                                {isDone ? <CheckCircle2 className="w-5 h-5 text-emerald-400" /> : <rec.icon className={cn("w-5 h-5", config.color)} />}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className={cn("text-xs font-bold", isDone ? "text-slate-400 line-through" : "text-white")}>{rec.title}</h3>
                                    <span className={cn("px-2 py-0.5 rounded text-[7px] font-black uppercase tracking-wider border shrink-0", config.bg, config.color, config.border)}>
                                        {rec.priority}
                                    </span>
                                </div>
                                <p className="text-slate-500 text-[10px] truncate">{rec.description}</p>
                            </div>

                            <div className="flex items-center gap-4 shrink-0">
                                <div className="text-right">
                                    <div className="text-[9px] text-emerald-400 font-black">{rec.impact}</div>
                                    <div className="text-[8px] text-slate-600 uppercase">{rec.effort}</div>
                                </div>
                                <ArrowRight className="w-4 h-4 text-slate-700 group-hover:text-white transition-colors" />
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
