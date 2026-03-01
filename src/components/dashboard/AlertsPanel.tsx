"use client";

import React, { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/lib/hooks/useSocket";
import { AlertItem } from "./AlertItem";
import { ShieldCheck, Loader2 } from "lucide-react";
import { AnimatePresence } from "framer-motion";

const fetchSignals = async () => {
    const res = await fetch("/api/signals");
    if (!res.ok) throw new Error("Failed to fetch signals");
    return res.json();
};

export const AlertsPanel = () => {
    const queryClient = useQueryClient();
    const socket = useSocket();

    const { data: signals, isLoading, error } = useQuery({
        queryKey: ["signals"],
        queryFn: fetchSignals,
    });

    useEffect(() => {
        if (!socket) return;
        socket.on("privacy_score_updated", () => queryClient.invalidateQueries({ queryKey: ["signals"] }));
        return () => { socket.off("privacy_score_updated"); };
    }, [socket, queryClient]);

    return (
        <div className="h-full flex flex-col relative">
            <div className="flex-1 overflow-y-auto no-scrollbar space-y-2 pb-4 pt-2">
                <AnimatePresence mode="popLayout">
                    {isLoading ? (
                        <div className="flex items-center justify-center py-20 h-full">
                            <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
                        </div>
                    ) : error || !signals ? (
                        <div className="flex flex-col items-center justify-center py-20 h-full opacity-30">
                            <ShieldCheck className="w-10 h-10 text-red-500 mb-2" />
                            <p className="text-[9px] uppercase font-black tracking-widest text-red-400">Signal Mesh Offline</p>
                        </div>
                    ) : signals.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 h-full opacity-30">
                            <p className="text-[9px] uppercase font-black tracking-widest text-slate-500">No signals detected</p>
                        </div>
                    ) : (
                        signals.map((signal: any) => (
                            <AlertItem
                                key={signal.id}
                                alert={{
                                    ...signal,
                                    severity: signal.type,
                                    title: signal.label,
                                    createdAt: new Date(signal.timestamp)
                                }}
                                onMarkRead={() => { }}
                            />
                        ))
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
