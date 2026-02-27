"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/lib/hooks/useSocket";
import { AlertItem } from "./AlertItem";
import { ShieldCheck, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const fetchAlerts = async (filters: any) => {
    const params = new URLSearchParams();
    if (filters.severity) params.append("severity", filters.severity);
    if (filters.unreadOnly) params.append("unreadOnly", "true");
    params.append("page", filters.page.toString());

    const res = await fetch(`/api/alerts?${params.toString()}`);
    if (!res.ok) throw new Error("Failed to fetch alerts");
    return res.json();
};

export const AlertsPanel = () => {
    const queryClient = useQueryClient();
    const socket = useSocket();
    const [filters, setFilters] = useState({
        severity: null,
        unreadOnly: false,
        page: 1
    });

    const { data, isLoading, error } = useQuery({
        queryKey: ["alerts", filters],
        queryFn: () => fetchAlerts(filters),
    });

    const markReadMutation = useMutation({
        mutationFn: async (id: string) => {
            const res = await fetch(`/api/alerts/${id}/read`, { method: "PATCH" });
            if (!res.ok) throw new Error("Failed to mark read");
            return res.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["alerts"] });
        }
    });

    useEffect(() => {
        if (!socket) return;
        socket.on("new_alert", () => queryClient.invalidateQueries({ queryKey: ["alerts"] }));
        return () => { socket.off("new_alert"); };
    }, [socket, queryClient]);

    return (
        <div className="h-full flex flex-col relative">
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pb-4">
                <AnimatePresence mode="popLayout">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-20 h-full">
                            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                        </div>
                    ) : error ? (
                        <div className="flex flex-col items-center justify-center py-20 h-full opacity-30">
                            <ShieldCheck className="w-10 h-10 text-red-500 mb-2" />
                            <p className="text-[9px] uppercase font-black tracking-widest text-red-400">Feed Sync Error</p>
                        </div>
                    ) : data?.alerts.length === 0 ? (
                        [
                            { id: "sys-1", severity: "LOW", title: "Neural Link Established", description: "Secure handshake complete on port 443.", createdAt: new Date() },
                            { id: "sys-2", severity: "MEDIUM", title: "Background Telemetry", description: "Standard heartbeat ping detected from com.android.vending. Packet size nominal.", createdAt: new Date(Date.now() - 120000) },
                            { id: "sys-3", severity: "HIGH", title: "Suspicious Location Ping", description: "App com.maps.proxy requested fine location in background state.", createdAt: new Date(Date.now() - 300000) },
                            { id: "sys-4", severity: "LOW", title: "Cache Optimization", description: "Cleared 45MB of volatile memory from sector 7G.", createdAt: new Date(Date.now() - 3600000) },
                            { id: "sys-5", severity: "CRITICAL", title: "Unencrypted Payload", description: "Detected plaintext HTTP packet broadcasting device ID.", createdAt: new Date(Date.now() - 7200000) },
                            { id: "sys-6", severity: "MEDIUM", title: "Permission Anomaly", description: "Flashlight app requesting access to Contacts.", createdAt: new Date(Date.now() - 8640000) },
                            { id: "sys-7", severity: "LOW", title: "Network Stability", description: "Latency drop detected on primary relay node.", createdAt: new Date(Date.now() - 10000000) }
                        ].map((alert: any) => (
                            <AlertItem
                                key={alert.id}
                                alert={alert}
                                onMarkRead={() => { }}
                            />
                        ))
                    ) : (
                        data?.alerts.map((alert: any) => (
                            <AlertItem
                                key={alert.id}
                                alert={alert}
                                onMarkRead={(id) => markReadMutation.mutate(id)}
                            />
                        ))
                    )}
                </AnimatePresence>
            </div>

            {/* Minimal Pagination */}
            {data?.total > 10 && (
                <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-[#020617] via-[#020617]/80 to-transparent flex items-end justify-between px-2 pb-1">
                    <button
                        disabled={filters.page === 1}
                        onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                        className="text-[9px] font-bold text-slate-500 hover:text-white uppercase tracking-widest disabled:opacity-30"
                    >
                        PREV
                    </button>
                    <span className="text-[8px] font-mono text-blue-500 opacity-50">
                        PG. {filters.page} / {Math.ceil(data.total / 10)}
                    </span>
                    <button
                        disabled={data.total <= filters.page * 10}
                        onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                        className="text-[9px] font-bold text-slate-500 hover:text-white uppercase tracking-widest disabled:opacity-30"
                    >
                        NEXT
                    </button>
                </div>
            )}
        </div>
    );
};
