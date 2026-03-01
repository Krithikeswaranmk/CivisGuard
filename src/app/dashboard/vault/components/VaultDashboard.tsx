"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Lock, AlertTriangle, Fingerprint, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import CredentialList from "./CredentialList";
import AddCredentialModal from "./AddCredentialModal";

export default function VaultDashboard() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [stats, setStats] = useState({
        score: 0,
        total: 0,
        highRisk: 0,
        breached: 0
    });

    useEffect(() => {
        async function fetchStats() {
            try {
                const res = await fetch("/api/vault");
                const entries = await res.json();

                const total = entries.length;
                const highRisk = entries.filter((e: any) => e.riskScore < 60).length;
                const breached = entries.filter((e: any) => e.isBreached).length;
                const avgScore = total > 0
                    ? Math.round(entries.reduce((acc: number, e: any) => acc + (e.riskScore || 0), 0) / total)
                    : 100;

                setStats({ score: avgScore, total, highRisk, breached });
            } catch (error) {
                console.error("[VaultDashboard] Failed to fetch stats");
            }
        }
        fetchStats();
    }, [refreshTrigger]);

    return (
        <div className="space-y-8 pb-20">
            {/* Header Area */}
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-4xl font-black text-white tracking-tighter uppercase mb-2">Password Vault</h1>
                    <p className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em] flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        Zero-Knowledge Intelligence Module Active
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={async () => {
                            const optionsRes = await fetch("/api/vault/webauthn/register/options");
                            const options = await optionsRes.json();
                            const { startRegistration } = await import("@simplewebauthn/browser");
                            const attResp = await startRegistration(options);
                            await fetch("/api/vault/webauthn/register/verify", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ response: attResp }),
                            });
                            setRefreshTrigger(t => t + 1);
                        }}
                        className="p-4 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-2xl border border-white/10 transition-all flex items-center gap-3 active:scale-[0.98] group"
                        title="Enroll Biometrics"
                    >
                        <Fingerprint className="w-5 h-5 group-hover:scale-110 transition-transform" />
                        <span className="text-[10px] font-black uppercase tracking-widest hidden md:block">Link Identity</span>
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] tracking-[0.2em] rounded-2xl transition-all shadow-[0_10px_30px_rgba(37,99,235,0.2)] flex items-center gap-3 group active:scale-[0.98]"
                    >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
                        INITIALIZE_ENTRY
                    </button>
                </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: "Vault Health", value: stats.score, unit: "/100", color: "text-blue-500", icon: ShieldCheck },
                    { label: "Total Assets", value: stats.total, unit: "entries", color: "text-white", icon: Lock },
                    { label: "Security Alerts", value: stats.highRisk, unit: "warnings", color: "text-red-500", icon: AlertTriangle },
                    { label: "Breach Status", value: stats.breached > 0 ? "ALERT" : "SAFE", unit: "monitoring", color: stats.breached > 0 ? "text-red-500" : "text-emerald-500", icon: Fingerprint },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white/5 border border-white/10 p-8 rounded-[32px] backdrop-blur-3xl group hover:border-blue-500/30 transition-all duration-500 relative overflow-hidden"
                    >
                        <div className="absolute -right-4 -top-4 w-20 h-20 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors" />
                        <stat.icon className={cn("w-6 h-6 mb-6", stat.color)} />
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">{stat.label}</div>
                        <div className="flex items-baseline gap-2">
                            <span className={cn("text-4xl font-black tracking-tighter", stat.color)}>{stat.value}</span>
                            <span className="text-[10px] font-black text-slate-600 uppercase">{stat.unit}</span>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex items-center justify-between px-4">
                        <h3 className="text-xs font-black text-white uppercase tracking-[0.3em]">Encrypted Storage</h3>
                        <div className="flex gap-4">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest cursor-pointer hover:text-white transition-colors underline underline-offset-8 decoration-blue-500">All</span>
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest cursor-pointer hover:text-white transition-colors">Risk</span>
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest cursor-pointer hover:text-white transition-colors">Shared</span>
                        </div>
                    </div>

                    {stats.total === 0 ? (
                        <div className="bg-white/5 border border-dashed border-white/10 rounded-[40px] p-20 backdrop-blur-3xl flex flex-col items-center justify-center text-center">
                            <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center mb-8 border border-white/5 shadow-inner group">
                                <Lock className="w-10 h-10 text-slate-700 group-hover:text-blue-500 group-hover:scale-110 transition-all duration-500" />
                            </div>
                            <h3 className="text-2xl font-black text-white mb-4 uppercase tracking-tighter">Vault Initialized but Empty</h3>
                            <p className="text-slate-500 text-sm max-w-sm mb-10 font-medium leading-relaxed">
                                Your zero-knowledge enclave is active. Start adding credentials to enable the risk engine and forensic monitoring.
                            </p>
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="px-10 py-4 bg-white/5 hover:bg-white/10 text-white font-black text-[10px] tracking-[0.3em] rounded-2xl border border-white/10 transition-all active:scale-[0.98]"
                            >
                                START_ENCRYPTION_WIZARD
                            </button>
                        </div>
                    ) : (
                        <CredentialList refreshTrigger={refreshTrigger} />
                    )}
                </div>

                <div className="space-y-8">
                    {/* Intelligence Sidebar */}
                    <div className="bg-white/5 border border-white/10 rounded-[40px] p-10 backdrop-blur-3xl relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-transparent opacity-30" />
                        <h3 className="text-xs font-black text-white mb-10 uppercase tracking-[0.3em] flex items-center gap-3">
                            <ShieldCheck className="w-4 h-4 text-blue-500" />
                            Intelligence Feed
                        </h3>
                        <div className="space-y-8">
                            {[
                                { text: "Master password health is optimal.", time: "Real-time" },
                                { text: `Breach monitor scanning ${stats.total} entries.`, time: "Continuous" },
                                { text: "Vault encryption: AES-256-GCM.", time: "L3 Protocol" },
                                { text: "Auto-lock timer active (300s).", time: "Stateful" }
                            ].map((log, i) => (
                                <div key={i} className="flex gap-5 items-start group">
                                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 shrink-0 shadow-[0_0_12px_rgba(59,130,246,0.6)] group-hover:scale-125 transition-transform" />
                                    <div>
                                        <p className="text-[11px] font-black text-slate-300 leading-relaxed uppercase tracking-tight mb-1">{log.text}</p>
                                        <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{log.time}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Policy Engine Link */}
                    <div className="bg-gradient-to-br from-blue-600/20 to-transparent border border-blue-500/20 rounded-[40px] p-8 backdrop-blur-3xl group hover:from-blue-600/30 transition-all cursor-pointer">
                        <div className="flex items-center justify-between mb-4">
                            <Fingerprint className="text-blue-500 w-8 h-8" />
                            <div className="px-3 py-1 bg-blue-500/20 rounded-full text-[8px] font-black text-blue-400 uppercase tracking-widest border border-blue-500/30">L4 Priority</div>
                        </div>
                        <h4 className="text-sm font-black text-white uppercase tracking-tighter mb-2">Policy Intelligence</h4>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-wide leading-relaxed">
                            Sync vault findings with legal document analysis for advanced risk profiling.
                        </p>
                    </div>
                </div>
            </div>

            <AddCredentialModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => setRefreshTrigger(t => t + 1)}
            />
        </div>
    );
}
