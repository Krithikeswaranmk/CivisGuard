"use client";

import React, { useState } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
    Grid, Search, Filter, ShieldAlert, ShieldCheck, ShieldOff,
    AlertTriangle, Download, ChevronRight, Loader2, Wifi, Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSocket } from "@/lib/hooks/useSocket";

const fetchApps = async ({ page, search, riskLevel }: any) => {
    const params = new URLSearchParams({ page: page.toString(), limit: "12", search, sortBy: "riskScore", sortOrder: "desc" });
    if (riskLevel) params.append("riskLevel", riskLevel);
    const res = await fetch(`/api/apps?${params.toString()}`);
    if (!res.ok) throw new Error("Fetch error");
    return res.json();
};

const riskConfig: Record<string, { color: string; bg: string; border: string; icon: any; glow: string }> = {
    CRITICAL: { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", icon: ShieldOff, glow: "shadow-[0_0_25px_rgba(239,68,68,0.15)]" },
    HIGH: { color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20", icon: ShieldAlert, glow: "shadow-[0_0_25px_rgba(251,146,60,0.15)]" },
    MEDIUM: { color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20", icon: AlertTriangle, glow: "shadow-[0_0_25px_rgba(250,204,21,0.1)]" },
    LOW: { color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", icon: ShieldCheck, glow: "shadow-[0_0_25px_rgba(52,211,153,0.1)]" },
};

export default function SignalsPage() {
    const queryClient = useQueryClient();
    const socket = useSocket();
    const [search, setSearch] = useState("");
    const [riskLevel, setRiskLevel] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const { data, isLoading, error } = useQuery({
        queryKey: ["apps", { page, search, riskLevel }],
        queryFn: () => fetchApps({ page, search, riskLevel }),
        placeholderData: (prev: any) => prev,
        staleTime: 30000,
    });

    const importMutation = useMutation({
        mutationFn: async () => {
            const res = await fetch("/api/apps", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    apps: [
                        { appIdentifier: "com.chat.secure", appName: "SecureChat", permissions: ["CAMERA", "MICROPHONE", "SMS"] },
                        { appIdentifier: "com.maps.proxy", appName: "ShadowMaps", permissions: ["LOCATION_BACKGROUND", "SMS"] },
                        { appIdentifier: "com.vault.zero", appName: "ZeroVault", permissions: ["STORAGE", "CONTACTS"] },
                        { appIdentifier: "com.social.light", appName: "LightSocial", permissions: ["NOTIFICATIONS", "BLUETOOTH"] },
                        { appIdentifier: "com.crypto.node", appName: "NodeWallet", permissions: ["SMS", "NOTIFICATIONS"] },
                        { appIdentifier: "com.fitness.track", appName: "FitTracker", permissions: ["LOCATION_BACKGROUND", "CAMERA", "STORAGE"] },
                        { appIdentifier: "com.news.daily", appName: "DailyPulse", permissions: ["NOTIFICATIONS"] },
                        { appIdentifier: "com.bank.mobile", appName: "MobileBank", permissions: ["SMS", "CONTACTS", "STORAGE"] },
                    ]
                })
            });
            if (!res.ok) throw new Error("Import failed");
            return res.json();
        },
        onSuccess: () => {
            setTimeout(() => queryClient.invalidateQueries({ queryKey: ["apps"] }), 2000);
        }
    });

    React.useEffect(() => {
        if (!socket) return;
        socket.on("apps_updated", () => queryClient.invalidateQueries({ queryKey: ["apps"] }));
        return () => { socket.off("apps_updated"); };
    }, [socket, queryClient]);

    const riskLevels = ["CRITICAL", "HIGH", "MEDIUM", "LOW"];

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shadow-[0_0_30px_rgba(59,130,246,0.15)]">
                        <Grid className="w-7 h-7 text-blue-400" />
                    </div>
                    <div>
                        <h1 className="text-[14px] font-black text-white uppercase tracking-[0.5em]">Signal Intelligence</h1>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">
                            Monitoring {data?.total || 0} application signals
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => importMutation.mutate()}
                    disabled={importMutation.isPending}
                    className="flex items-center gap-3 px-6 py-3 bg-blue-600 rounded-2xl text-[10px] font-black text-white uppercase tracking-widest hover:bg-blue-500 transition-all shadow-[0_10px_30px_rgba(37,99,235,0.3)] active:scale-95 disabled:opacity-50"
                >
                    {importMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                    Import Signals
                </button>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search signals..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="w-full pl-11 pr-4 py-3 bg-white/[0.03] border border-white/5 rounded-2xl text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/30 transition-all"
                    />
                </div>
                <div className="flex items-center gap-1.5">
                    <button
                        onClick={() => { setRiskLevel(null); setPage(1); }}
                        className={cn("px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", !riskLevel ? "bg-white/10 text-white" : "text-slate-500 hover:text-white")}
                    >All</button>
                    {riskLevels.map(level => (
                        <button
                            key={level}
                            onClick={() => { setRiskLevel(level); setPage(1); }}
                            className={cn("px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all", riskLevel === level ? `${riskConfig[level].bg} ${riskConfig[level].color} ${riskConfig[level].border} border` : "text-slate-500 hover:text-white")}
                        >{level}</button>
                    ))}
                </div>
            </div>

            {/* Signal Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                <AnimatePresence mode="popLayout">
                    {isLoading && !data ? (
                        [...Array(8)].map((_, i) => (
                            <div key={`skel-${i}`} className="h-40 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
                        ))
                    ) : data?.apps?.length === 0 ? (
                        <div className="col-span-full flex flex-col items-center justify-center py-32 opacity-30">
                            <Wifi className="w-16 h-16 text-slate-500 mb-6" />
                            <p className="text-[12px] font-black text-white uppercase tracking-[0.5em]">No Signals Detected</p>
                            <p className="text-[10px] text-slate-500 mt-2">Import applications to begin monitoring</p>
                        </div>
                    ) : (
                        data?.apps?.map((app: any, idx: number) => {
                            const config = riskConfig[app.riskLevel] || riskConfig.LOW;
                            const IconComp = config.icon;
                            return (
                                <motion.div
                                    key={app.id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: idx * 0.05 }}
                                    className={cn("group relative p-5 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-white/10 transition-all cursor-pointer", config.glow)}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border", config.bg, config.border)}>
                                            <IconComp className={cn("w-5 h-5", config.color)} />
                                        </div>
                                        <div className={cn("px-2.5 py-1 rounded-lg text-[8px] font-black uppercase tracking-wider border", config.bg, config.color, config.border)}>
                                            {app.riskLevel}
                                        </div>
                                    </div>

                                    <h3 className="text-white text-xs font-bold mb-1 group-hover:text-blue-400 transition-colors">{app.appName}</h3>
                                    <p className="text-slate-600 text-[9px] font-mono tracking-wider">{app.appIdentifier}</p>

                                    <div className="mt-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="text-[9px] text-slate-500 font-bold">
                                                <span className={cn("text-sm font-black", config.color)}>{app.riskScore}</span> risk
                                            </div>
                                            <div className="text-[9px] text-slate-600">
                                                <Eye className="w-3 h-3 inline mr-1 opacity-50" />{app.permissionCount} perms
                                            </div>
                                        </div>
                                        <ChevronRight className="w-4 h-4 text-slate-700 group-hover:text-white transition-colors" />
                                    </div>

                                    {/* Risk bar */}
                                    <div className="mt-3 h-0.5 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div className={cn("h-full rounded-full transition-all", app.riskLevel === "CRITICAL" ? "bg-red-500" : app.riskLevel === "HIGH" ? "bg-orange-500" : app.riskLevel === "MEDIUM" ? "bg-yellow-500" : "bg-emerald-500")} style={{ width: `${Math.min(app.riskScore, 100)}%` }} />
                                    </div>
                                </motion.div>
                            );
                        })
                    )}
                </AnimatePresence>
            </div>

            {/* Pagination */}
            {data && data.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                    {Array.from({ length: data.totalPages }, (_, i) => i + 1).map(p => (
                        <button
                            key={p}
                            onClick={() => setPage(p)}
                            className={cn("w-8 h-8 rounded-xl text-[10px] font-black transition-all", page === p ? "bg-blue-600 text-white" : "text-slate-500 hover:text-white hover:bg-white/5")}
                        >{p}</button>
                    ))}
                </div>
            )}
        </div>
    );
}
