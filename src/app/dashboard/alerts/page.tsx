"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
    Bell, BellOff, CheckCircle2, AlertTriangle, ShieldAlert,
    Info, Loader2, Filter, ChevronDown, Eye
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSocket } from "@/lib/hooks/useSocket";
import { formatDistanceToNow } from "date-fns";

const severityConfig: Record<string, { color: string; bg: string; border: string; icon: any }> = {
    CRITICAL: { color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", icon: ShieldAlert },
    HIGH: { color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20", icon: AlertTriangle },
    MEDIUM: { color: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20", icon: Info },
    LOW: { color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", icon: Info },
};

export default function AlertsPage() {
    const queryClient = useQueryClient();
    const socket = useSocket();
    const [filter, setFilter] = useState<string>("all");

    const { data, isLoading } = useQuery({
        queryKey: ["alerts-page", { filter }],
        queryFn: async () => {
            const params = new URLSearchParams({ page: "1", limit: "50" });
            if (filter !== "all") params.append("severity", filter.toUpperCase());
            const res = await fetch(`/api/alerts?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch");
            return res.json();
        },
        staleTime: 15000,
    });

    const markReadMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/alerts/${id}/read`, { method: "PATCH" });
            if (!res.ok) throw new Error("Failed");
            return res.json();
        },
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["alerts-page"] }),
    });

    useEffect(() => {
        if (!socket) return;
        socket.on("new_alert", () => queryClient.invalidateQueries({ queryKey: ["alerts-page"] }));
        return () => { socket.off("new_alert"); };
    }, [socket, queryClient]);

    const alerts = data?.alerts || [];
    const unreadCount = alerts.filter((a: any) => !a.isRead).length;

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                    <div className="relative">
                        <div className="w-14 h-14 rounded-2xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20 shadow-[0_0_30px_rgba(251,146,60,0.15)]">
                            <Bell className="w-7 h-7 text-orange-400" />
                        </div>
                        {unreadCount > 0 && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[8px] font-black text-white animate-pulse">
                                {unreadCount}
                            </div>
                        )}
                    </div>
                    <div>
                        <h1 className="text-[14px] font-black text-white uppercase tracking-[0.5em]">Alert Center</h1>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">
                            {alerts.length} alerts • {unreadCount} unread
                        </p>
                    </div>
                </div>
            </div>

            {/* Severity Filters */}
            <div className="flex items-center gap-2">
                {["all", "critical", "high", "medium", "low"].map(level => (
                    <button
                        key={level}
                        onClick={() => setFilter(level)}
                        className={cn(
                            "px-4 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all",
                            filter === level ? "bg-white/10 text-white border border-white/10" : "text-slate-500 hover:text-white"
                        )}
                    >{level}</button>
                ))}
            </div>

            {/* Alert List */}
            <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                    {isLoading ? (
                        [...Array(5)].map((_, i) => (
                            <div key={`skel-${i}`} className="h-20 bg-white/[0.02] border border-white/5 rounded-2xl animate-pulse" />
                        ))
                    ) : alerts.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-32 opacity-30">
                            <BellOff className="w-16 h-16 text-slate-500 mb-6" />
                            <p className="text-[12px] font-black text-white uppercase tracking-[0.5em]">All Clear</p>
                            <p className="text-[10px] text-slate-500 mt-2">No alerts match your filter</p>
                        </div>
                    ) : (
                        alerts.map((alert: any, idx: number) => {
                            const config = severityConfig[alert.severity] || severityConfig.LOW;
                            const IconComp = config.icon;
                            return (
                                <motion.div
                                    key={alert.id}
                                    layout
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ delay: idx * 0.03 }}
                                    className={cn(
                                        "group relative flex items-center gap-5 p-5 bg-white/[0.02] border rounded-2xl transition-all hover:border-white/10",
                                        alert.isRead ? "border-white/5 opacity-60" : `${config.border} ${config.glow}`
                                    )}
                                >
                                    <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center border shrink-0", config.bg, config.border)}>
                                        <IconComp className={cn("w-5 h-5", config.color)} />
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-white text-xs font-bold truncate">{alert.title}</h3>
                                            <span className={cn("px-2 py-0.5 rounded text-[7px] font-black uppercase tracking-wider border shrink-0", config.bg, config.color, config.border)}>
                                                {alert.severity}
                                            </span>
                                            {!alert.isRead && <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse shrink-0" />}
                                        </div>
                                        <p className="text-slate-500 text-[10px] truncate">{alert.message}</p>
                                        <p className="text-slate-700 text-[9px] mt-1 font-mono">
                                            {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                                        </p>
                                    </div>

                                    {!alert.isRead && (
                                        <button
                                            onClick={() => markReadMutation.mutate(alert.id)}
                                            disabled={markReadMutation.isPending}
                                            className="px-3 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-[8px] font-black text-slate-400 uppercase tracking-wider hover:bg-white/5 hover:text-white transition-all shrink-0"
                                        >
                                            <Eye className="w-3 h-3" />
                                        </button>
                                    )}
                                </motion.div>
                            );
                        })
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
