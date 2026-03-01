"use client";

import React from "react";
import { motion } from "framer-motion";
import { ListTodo, TrendingUp, AlertTriangle, ArrowRight, ShieldCheck, Key, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function LiveStatsPanel({ snapshot }: { snapshot: any }) {
    const router = useRouter();
    if (!snapshot) return null;

    const navigateTo = (path: string) => router.push(path);

    const quickActions = [
        { label: "Fix Weak Passwords", icon: Key, href: "/dashboard/vault", show: snapshot.weak_password_count > 0 },
        { label: "Enable 2FA", icon: ShieldCheck, href: "/dashboard/settings", show: true },
        { label: "View Breach Details", icon: AlertTriangle, href: "/dashboard/vault", show: snapshot.breached_accounts > 0 },
        { label: "Improve Privacy Score", icon: TrendingUp, href: "/dashboard/digital-profile", show: snapshot.privacy_score < 80 },
    ];

    return (
        <div className="space-y-6">
            {/* Urgent Alerts Section */}
            <div className="bg-[#0f172a] border border-white/10 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                    <AlertTriangle size={14} className="text-red-500" />
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Urgent Protocol</h3>
                </div>

                <div className="space-y-4">
                    <div className="p-4 bg-red-500/5 border border-red-500/20 rounded-2xl group cursor-pointer hover:bg-red-500/10 transition-all">
                        <span className="text-[8px] font-black text-red-500 uppercase tracking-widest mb-1 block">Top Risk Vector</span>
                        <p className="text-[11px] font-black text-white uppercase tracking-tight">{snapshot.top_risk_accounts[0] || "None Detected"}</p>
                    </div>

                    <div className="p-4 bg-orange-500/5 border border-orange-500/20 rounded-2xl">
                        <span className="text-[8px] font-black text-orange-500 uppercase tracking-widest mb-1 block">Highest Policy Risk</span>
                        <p className="text-[11px] font-black text-white uppercase tracking-tight">{snapshot.high_risk_policy_services[0] || "Stable"}</p>
                    </div>
                </div>
            </div>

            {/* Improvement Priority List */}
            <div className="bg-[#0f172a] border border-white/10 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                    <ListTodo size={14} className="text-blue-500" />
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Priority Queue</h3>
                </div>

                <div className="space-y-3">
                    {snapshot.improvement_priority_list.map((item: string, idx: number) => (
                        <div key={idx} className="flex gap-3 items-start p-3 bg-white/5 border border-white/5 rounded-xl">
                            <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight leading-relaxed">{item}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-blue-600/5 border border-blue-600/20 rounded-3xl p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                    <ArrowRight size={14} className="text-blue-500" />
                    <h3 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">Quick Directives</h3>
                </div>

                <div className="space-y-2">
                    {quickActions.filter(a => a.show).map((action, idx) => (
                        <button
                            key={idx}
                            onClick={() => navigateTo(action.href)}
                            className="w-full flex items-center justify-between p-3 bg-black/40 hover:bg-black/60 border border-white/5 rounded-xl transition-all group"
                        >
                            <div className="flex items-center gap-3">
                                <action.icon size={12} className="text-slate-500 group-hover:text-blue-500 transition-colors" />
                                <span className="text-[9px] font-black text-slate-500 group-hover:text-white uppercase tracking-widest">{action.label}</span>
                            </div>
                            <ArrowRight size={10} className="text-slate-800 group-hover:text-blue-500 transition-all opacity-0 group-hover:opacity-100 group-hover:translate-x-1" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
