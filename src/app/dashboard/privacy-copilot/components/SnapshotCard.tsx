"use client";

import React from "react";
import { motion } from "framer-motion";
import { Activity, ShieldAlert, Lock, AlertCircle, Fingerprint, Key, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SnapshotCard({ snapshot, refreshing }: { snapshot: any, refreshing: boolean }) {
    if (!snapshot) return null;

    const stats = [
        { label: "Privacy Score", value: snapshot.privacy_score, unit: "/100", icon: Activity, color: "text-blue-500", bg: "bg-blue-500/10" },
        { label: "Exposure Risk", value: snapshot.exposure_risk_level, unit: "", icon: ShieldAlert, color: snapshot.exposure_risk_level === "Low" ? "text-emerald-500" : "text-red-500", bg: "bg-red-500/10" },
        { label: "Vault Health", value: snapshot.vault_health_score, unit: "%", icon: Lock, color: "text-blue-400", bg: "bg-blue-400/10" },
        { label: "Breached", value: snapshot.breached_accounts, unit: "accounts", icon: Fingerprint, color: "text-red-500", bg: "bg-red-500/10" },
        { label: "Weak Pass", value: snapshot.weak_password_count, unit: "entries", icon: AlertCircle, color: "text-orange-500", bg: "bg-orange-500/10" },
        { label: "Reused Pass", value: snapshot.reused_password_count, unit: "entries", icon: Key, color: "text-purple-500", bg: "bg-purple-500/10" },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full bg-[#0f172a] border border-white/10 rounded-[32px] p-8 shadow-2xl relative overflow-hidden group mb-8"
        >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-transparent opacity-50 transition-all group-hover:opacity-100" />

            <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                    <Zap size={16} className="text-blue-500 animate-pulse" />
                    <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em]">Privacy Intelligence Snapshot</h2>
                </div>
                <div className="text-[9px] font-black text-slate-600 uppercase tracking-[0.2em]">
                    Last Analysis: {new Date(snapshot.last_scan_timestamp).toLocaleString()}
                </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-6 gap-6 relative z-10">
                {stats.map((stat, idx) => (
                    <motion.div
                        key={idx}
                        whileHover={{ y: -4 }}
                        className="p-4 bg-white/5 border border-white/5 rounded-2xl flex flex-col items-center justify-center text-center group/item transition-all hover:bg-white/10"
                    >
                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover/item:scale-110", stat.bg)}>
                            <stat.icon size={20} className={stat.color} />
                        </div>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{stat.label}</span>
                        <div className="flex items-baseline gap-1">
                            <span className={cn("text-xl font-black tracking-tighter", stat.color)}>
                                {refreshing ? "..." : stat.value}
                            </span>
                            <span className="text-[9px] font-bold text-slate-600 uppercase">{stat.unit}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
        </motion.div>
    );
}
