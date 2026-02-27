"use client";

import React, { useState, useRef, useEffect } from "react";
import { Bell, Info, AlertTriangle, ShieldAlert, CheckCircle2, Loader2, Search } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSocket } from "@/lib/hooks/useSocket";
import { UnreadBadge } from "./UnreadBadge";

const severityConfig: Record<string, { color: string; bg: string; icon: any }> = {
    CRITICAL: { color: "text-red-400", bg: "bg-red-500/10", icon: ShieldAlert },
    HIGH: { color: "text-orange-400", bg: "bg-orange-500/10", icon: AlertTriangle },
    MEDIUM: { color: "text-yellow-400", bg: "bg-yellow-500/10", icon: Info },
    LOW: { color: "text-blue-400", bg: "bg-blue-500/10", icon: Info },
};

export function NotificationDropdown() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const queryClient = useQueryClient();
    const socket = useSocket();

    const { data, isLoading } = useQuery({
        queryKey: ["alerts-dropdown"],
        queryFn: async () => {
            const res = await fetch("/api/alerts?limit=10");
            if (!res.ok) throw new Error("Failed to fetch alerts");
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
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["alerts-dropdown"] });
            queryClient.invalidateQueries({ queryKey: ["alerts", { unreadOnly: true }] });
            queryClient.invalidateQueries({ queryKey: ["alerts-page"] });
        },
    });

    useEffect(() => {
        if (!socket) return;
        const handleNewAlert = () => {
            queryClient.invalidateQueries({ queryKey: ["alerts-dropdown"] });
            queryClient.invalidateQueries({ queryKey: ["alerts", { unreadOnly: true }] });
        };
        socket.on("new_alert", handleNewAlert);
        return () => { socket.off("new_alert", handleNewAlert); };
    }, [socket, queryClient]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const alerts = data?.alerts || [];
    const unreadCount = alerts.filter((a: any) => !a.isRead).length;

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all relative group"
            >
                <Bell className="w-4 h-4" />
                <UnreadBadge count={unreadCount} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-3 w-80 bg-[#020617]/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 flex flex-col"
                    >
                        <div className="p-4 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-xs font-black text-white uppercase tracking-widest">Notifications</h3>
                            {unreadCount > 0 && (
                                <span className="text-[10px] text-blue-400 font-bold">{unreadCount} new</span>
                            )}
                        </div>

                        <div className="max-h-[320px] overflow-y-auto no-scrollbar">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center py-10 opacity-50">
                                    <Loader2 className="w-5 h-5 text-slate-400 animate-spin mb-3" />
                                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Loading feeds</span>
                                </div>
                            ) : alerts.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 opacity-50">
                                    <CheckCircle2 className="w-6 h-6 text-emerald-400 mb-3" />
                                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">No messages</span>
                                </div>
                            ) : (
                                <div className="divide-y divide-white/5">
                                    {alerts.map((alert: any) => {
                                        const config = severityConfig[alert.severity] || severityConfig.LOW;
                                        const IconComp = config.icon;
                                        return (
                                            <div
                                                key={alert.id}
                                                className={cn(
                                                    "p-4 hover:bg-white/[0.02] transition-colors flex gap-4 cursor-pointer",
                                                    !alert.isRead ? "bg-white/[0.01]" : "opacity-60"
                                                )}
                                                onClick={() => {
                                                    if (!alert.isRead) markReadMutation.mutate(alert.id);
                                                }}
                                            >
                                                <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5", config.bg)}>
                                                    <IconComp className={cn("w-4 h-4", config.color)} />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-start justify-between gap-2 mb-1">
                                                        <h4 className="text-[11px] font-bold text-white leading-tight">{alert.title}</h4>
                                                        {!alert.isRead && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0 mt-1" />}
                                                    </div>
                                                    <p className="text-[10px] text-slate-400 leading-snug line-clamp-2">{alert.message}</p>
                                                    <p className="text-[9px] text-slate-600 mt-2 font-mono">
                                                        {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        <a href="/dashboard/alerts" className="p-3 bg-white/[0.02] hover:bg-white/[0.05] border-t border-white/5 text-center text-[10px] font-black text-slate-400 hover:text-white uppercase tracking-[0.2em] transition-colors block">
                            View All Signals
                        </a>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
