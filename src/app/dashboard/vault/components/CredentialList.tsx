"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Shield, Eye, EyeOff, Copy, Trash2, Globe, ExternalLink, AlertTriangle, User } from "lucide-react";
import { VaultCrypto } from "@/lib/vault/crypto";
import { VaultRiskEngine } from "@/lib/vault/risk-engine";
import { useVault } from "@/lib/providers/VaultProvider";
import { cn } from "@/lib/utils";

export default function CredentialList({ refreshTrigger }: { refreshTrigger: number }) {
    const { masterKey } = useVault();
    const [entries, setEntries] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [decryptedEntries, setDecryptedEntries] = useState<any>({});
    const [showPasswords, setShowPasswords] = useState<any>({});
    const [expandedEntry, setExpandedEntry] = useState<string | null>(null);

    useEffect(() => {
        async function fetchEntries() {
            setLoading(true);
            try {
                const res = await fetch("/api/vault");
                const data = await res.json();
                setEntries(data);
            } catch (error) {
                console.error("[CredentialList] Failed to fetch entries");
            } finally {
                setLoading(false);
            }
        }
        fetchEntries();
    }, [refreshTrigger]);

    const handleDecrypt = async (entry: any) => {
        if (!masterKey || decryptedEntries[entry.id]) return;
        try {
            const decryptedString = await VaultCrypto.decrypt(
                entry.encryptedData,
                entry.iv,
                entry.authTag,
                masterKey
            );
            const decryptedData = JSON.parse(decryptedString);
            setDecryptedEntries((prev: any) => ({ ...prev, [entry.id]: decryptedData }));
            return decryptedData;
        } catch (error) {
            console.error("[CredentialList] Decryption failed:", error);
        }
    };

    const toggleShowPassword = async (entry: any) => {
        if (!decryptedEntries[entry.id]) {
            await handleDecrypt(entry);
        }
        setShowPasswords((prev: any) => ({ ...prev, [entry.id]: !prev[entry.id] }));
    };

    const copyToClipboard = async (entry: any, field: 'username' | 'password') => {
        let data = decryptedEntries[entry.id];
        if (!data) {
            data = await handleDecrypt(entry);
        }
        if (data && data[field]) {
            navigator.clipboard.writeText(data[field]);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Proceed with deletion of this secure entry? This action is irreversible.")) return;
        try {
            const res = await fetch(`/api/vault/${id}`, { method: "DELETE" });
            if (res.ok) {
                setEntries(entries.filter(e => e.id !== id));
            }
        } catch (error) {
            console.error("[CredentialList] Delete failed");
        }
    };

    if (loading) return (
        <div className="space-y-4">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-24 w-full bg-white/5 border border-white/5 rounded-3xl animate-pulse" />
            ))}
        </div>
    );

    if (entries.length === 0) return null;

    return (
        <div className="grid grid-cols-1 gap-4">
            {entries.map((entry) => (
                <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/5 border border-white/10 rounded-3xl p-6 hover:border-blue-500/30 transition-all group flex items-center justify-between backdrop-blur-xl relative overflow-hidden"
                >
                    <div className="flex flex-col w-full">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6 relative z-10">
                                <div className="w-14 h-14 bg-slate-950 rounded-2xl flex items-center justify-center border border-white/10 relative shadow-inner">
                                    <Globe size={24} className="text-slate-500 group-hover:text-blue-500/50 transition-colors" />
                                    {entry.isBreached && (
                                        <div className="absolute -top-2 -right-2 w-6 h-6 bg-red-600 rounded-lg flex items-center justify-center border-2 border-[#020617] shadow-lg animate-pulse">
                                            <AlertTriangle size={10} className="text-white" />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <div className="flex items-center gap-3 mb-1.5">
                                        <h4 className="text-sm font-black text-white uppercase tracking-tighter">
                                            {decryptedEntries[entry.id]?.name || "ENCRYPTED_ENTRY"}
                                        </h4>
                                        <span className="text-[9px] bg-blue-500/10 px-2 py-0.5 rounded-lg text-blue-400 font-black uppercase tracking-widest border border-blue-500/20">
                                            {entry.category}
                                        </span>
                                    </div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                        <User size={10} />
                                        {decryptedEntries[entry.id]?.username || "••••••••••••"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-6 relative z-10">
                                {/* Decrypted Payload Preview */}
                                <AnimatePresence>
                                    {showPasswords[entry.id] && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            exit={{ opacity: 0, scale: 0.95 }}
                                            className="bg-blue-600/10 px-4 py-2 rounded-xl border border-blue-500/20 mr-2"
                                        >
                                            <span className="text-xs font-mono text-blue-400 font-bold">{decryptedEntries[entry.id]?.password}</span>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Security Rating & Hygiene */}
                                <div
                                    className={cn(
                                        "flex items-center gap-4 mr-2 px-4 border-r border-white/5 cursor-pointer hover:bg-white/10 rounded-2xl transition-all p-2 group/health",
                                        expandedEntry === entry.id && "bg-blue-600/10 border-blue-500/20"
                                    )}
                                    onClick={() => setExpandedEntry(expandedEntry === entry.id ? null : entry.id)}
                                >
                                    <div className="flex flex-col items-end">
                                        <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1 group-hover/health:translate-x-[-2px] transition-transform">Advisor</span>
                                        <span className={cn(
                                            "text-sm font-black",
                                            entry.riskScore > 80 ? "text-emerald-500" : entry.riskScore > 50 ? "text-blue-500" : "text-red-500"
                                        )}>
                                            {entry.riskScore}<span className="text-[8px] opacity-50 ml-0.5">%</span>
                                        </span>
                                    </div>
                                    <div className="w-px h-8 bg-white/5" />
                                    <div className="flex flex-col items-end min-w-[40px]">
                                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Age</span>
                                        <span className={cn(
                                            "text-[10px] font-black uppercase",
                                            (Date.now() - new Date(entry.lastPasswordChange || entry.createdAt).getTime()) > 90 * 24 * 60 * 60 * 1000 ? "text-orange-500" : "text-slate-400"
                                        )}>
                                            {Math.floor((Date.now() - new Date(entry.lastPasswordChange || entry.createdAt).getTime()) / (1000 * 60 * 60 * 24))}d
                                        </span>
                                        {entry.isBreached && (
                                            <span className="text-[7px] font-black text-red-500 uppercase tracking-widest animate-pulse">BREACH!</span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center bg-black/40 rounded-2xl p-1 border border-white/5 ring-1 ring-white/5">
                                    <ControlButton
                                        icon={showPasswords[entry.id] ? EyeOff : Eye}
                                        onClick={() => toggleShowPassword(entry)}
                                        active={showPasswords[entry.id]}
                                        tooltip="Peek Payload"
                                    />
                                    <ControlButton
                                        icon={Copy}
                                        onClick={() => copyToClipboard(entry, 'password')}
                                        tooltip="Clone Payload"
                                    />
                                    <ControlButton
                                        icon={ExternalLink}
                                        onClick={() => decryptedEntries[entry.id]?.url && window.open(decryptedEntries[entry.id].url, "_blank")}
                                        disabled={!decryptedEntries[entry.id]?.url}
                                        tooltip="Navigate Target"
                                    />
                                    <div className="w-px h-6 bg-white/5 mx-1" />
                                    <ControlButton
                                        icon={Trash2}
                                        onClick={() => handleDelete(entry.id)}
                                        danger
                                        tooltip="Purge Entry"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Recommendations Overlay (Now Relative) */}
                        <AnimatePresence>
                            {expandedEntry === entry.id && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: "auto", opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="mt-4 pt-4 border-t border-white/5 bg-slate-900/50 rounded-2xl p-4"
                                >
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-2">
                                            <Shield size={12} className="text-blue-500" />
                                            <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">Security Advisor Feedback</span>
                                        </div>
                                        <button onClick={() => setExpandedEntry(null)} className="text-[8px] font-black text-slate-600 uppercase hover:text-white transition-colors">Dismiss</button>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {VaultRiskEngine.getRecommendations({
                                            entropy: entry.riskScore,
                                            ageInDays: Math.floor((Date.now() - new Date(entry.lastPasswordChange || entry.createdAt).getTime()) / (1000 * 60 * 60 * 24)),
                                            isBreached: entry.isBreached,
                                            has2FA: false
                                        }).map((tip, idx) => (
                                            <div key={idx} className={cn(
                                                "flex gap-3 items-center p-3 rounded-xl border",
                                                tip.startsWith("CRITICAL")
                                                    ? "bg-red-500/10 border-red-500/20"
                                                    : "bg-white/5 border-white/5"
                                            )}>
                                                <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", tip.startsWith("CRITICAL") ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" : "bg-blue-500")} />
                                                <p className={cn("text-[10px] font-black uppercase tracking-tight leading-relaxed", tip.startsWith("CRITICAL") ? "text-red-400" : "text-slate-400")}>
                                                    {tip}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            ))}
        </div>
    );
}

function ControlButton({ icon: Icon, onClick, active, disabled, danger, tooltip }: any) {
    return (
        <div className="group/btn relative">
            <button
                onClick={onClick}
                disabled={disabled}
                className={cn(
                    "p-3 rounded-xl transition-all duration-300 disabled:opacity-20 flex items-center justify-center",
                    active
                        ? "bg-blue-600/20 text-blue-400 shadow-[0_0_15px_rgba(37,99,235,0.2)]"
                        : danger
                            ? "hover:bg-red-500/10 text-slate-500 hover:text-red-500"
                            : "hover:bg-white/5 text-slate-500 hover:text-white"
                )}
            >
                <Icon size={16} />
            </button>
            {/* Simple Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black border border-white/10 rounded text-[9px] font-black text-white uppercase tracking-widest opacity-0 group-hover/btn:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20 shadow-2xl">
                {tooltip}
            </div>
        </div>
    );
}

