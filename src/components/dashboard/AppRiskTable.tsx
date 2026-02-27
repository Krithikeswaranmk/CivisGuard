"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/lib/hooks/useSocket";
import { AppRow } from "./AppRow";
import { ShieldCheck, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const fetchApps = async ({ page, search, riskLevel }: any) => {
    const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search,
        sortBy: "riskScore",
        sortOrder: "desc"
    });
    if (riskLevel) params.append("riskLevel", riskLevel);

    const res = await fetch(`/api/apps?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch apps");
    return res.json();
};

export const AppRiskTable = () => {
    const queryClient = useQueryClient();
    const socket = useSocket();
    const [search, setSearch] = useState("");
    const [riskLevel, setRiskLevel] = useState<string | null>(null);
    const [page, setPage] = useState(1);

    const { data, isLoading } = useQuery({
        queryKey: ["apps", { page, search, riskLevel }],
        queryFn: () => fetchApps({ page, search, riskLevel }),
        staleTime: 30000
    });

    useEffect(() => {
        if (!socket) return;
        socket.on("apps_updated", () => queryClient.invalidateQueries({ queryKey: ["apps"] }));
        return () => { socket.off("apps_updated"); };
    }, [socket, queryClient]);

    return (
        <div className="flex flex-col h-full bg-[#020617]/20 border-[0.5px] border-white/5 rounded-3xl p-6 relative overflow-hidden shadow-[inset_0_0_80px_rgba(0,0,0,0.8)]">
            {/* Ambient Inner Glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-blue-500/5 blur-[80px] pointer-events-none" />

            {/* Header / Search Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4 relative z-10">
                <div className="flex items-center gap-3">
                    <div className="flex flex-col">
                        <span className="text-[14px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
                            Active Surface Assets
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-1">Real-time Neural Monitoring</span>
                    </div>
                </div>

                <div className="relative group w-full md:w-96">
                    <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                        <svg className="w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    </div>
                    <input
                        type="text"
                        placeholder="QUERY ASSET IDENTIFIER..."
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                        className="w-full bg-[#0f172a]/80 backdrop-blur-xl border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-[11px] uppercase font-mono tracking-[0.2em] text-white placeholder:text-white/20 focus:outline-none focus:border-blue-500/50 focus:shadow-[0_0_30px_rgba(59,130,246,0.15)] transition-all duration-500"
                    />
                    <div className="absolute inset-0 rounded-2xl border border-transparent group-hover:border-white/5 pointer-events-none transition-colors duration-500" />
                </div>
            </div>

            {/* Table Headers */}
            <div className="flex items-center justify-between px-6 py-3 mb-2 bg-[#020617]/50 border border-white/5 rounded-xl relative z-10 hidden md:flex">
                <div className="w-[30%] text-[8px] font-black text-slate-500 uppercase tracking-[0.4em]">Identity Protocol</div>
                <div className="w-[40%] text-center text-[8px] font-black text-slate-500 uppercase tracking-[0.4em]">Core Metrics</div>
                <div className="w-[30%] text-right text-[8px] font-black text-slate-500 uppercase tracking-[0.4em]">Status Link</div>
            </div>

            {/* Data Rows Container */}
            <div className="flex-1 space-y-2 relative z-10 overflow-y-auto no-scrollbar pr-1 min-h-[400px]">
                <AnimatePresence mode="popLayout">
                    {isLoading && !data ? (
                        [...Array(6)].map((_, i) => (
                            <div key={i} className="h-[72px] bg-white/[0.02] border-[0.5px] border-white/5 rounded-2xl animate-pulse backdrop-blur-xl" />
                        ))
                    ) : data?.apps.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 opacity-30 grayscale relative">
                            <div className="absolute inset-0 bg-blue-500/5 blur-[50px] rounded-full" />
                            <ShieldCheck className="w-16 h-16 text-slate-400 mb-6 relative z-10" />
                            <p className="text-[12px] font-black text-white uppercase tracking-[0.8em] relative z-10">No Assets Found</p>
                        </div>
                    ) : (
                        data?.apps.map((app: any) => (
                            <AppRow key={app.id} app={app} onClick={() => { }} />
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Futuristic Pagination Context */}
            {data?.totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between bg-[#0f172a]/50 backdrop-blur-xl border border-white/5 rounded-xl p-3 relative z-10">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[9px] font-black text-white uppercase tracking-[0.3em] disabled:opacity-20 transition-all border border-white/5 hover:border-white/10"
                    >
                        &lt; Prev Sector
                    </button>

                    <div className="flex items-center gap-4">
                        <div className="h-px w-12 bg-gradient-to-r from-transparent via-blue-500/50 to-transparent hidden sm:block" />
                        <span className="text-[12px] font-mono text-blue-400 font-bold bg-[#020617] px-4 py-1.5 rounded-lg border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]">
                            {page} <span className="text-slate-500 mx-1">/</span> {data.totalPages}
                        </span>
                        <div className="h-px w-12 bg-gradient-to-r from-blue-500/50 via-blue-500/50 to-transparent hidden sm:block" />
                    </div>

                    <button
                        disabled={page === data.totalPages}
                        onClick={() => setPage(page + 1)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-[9px] font-black text-white uppercase tracking-[0.3em] disabled:opacity-20 transition-all border border-white/5 hover:border-white/10"
                    >
                        Next Sector &gt;
                    </button>
                </div>
            )}
        </div>
    );
};
