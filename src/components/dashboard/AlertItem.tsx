"use client";

import React from "react";
import { ShieldAlert, ShieldX, Zap, Info, Clock, CheckCircle2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface AlertItemProps {
    alert: any;
    onMarkRead: (id: string) => void;
}

export const AlertItem = ({ alert, onMarkRead }: AlertItemProps) => {
    const getSeverityStyles = (severity: string) => {
        switch (severity) {
            case "CRITICAL":
                return { icon: ShieldX, color: "text-red-500", glow: "shadow-[0_0_10px_rgba(239,68,68,0.3)]" };
            case "HIGH":
                return { icon: ShieldAlert, color: "text-orange-500", glow: "shadow-[0_0_10px_rgba(249,115,22,0.3)]" };
            case "MEDIUM":
                return { icon: Zap, color: "text-yellow-500", glow: "shadow-[0_0_10px_rgba(234,179,8,0.3)]" };
            default:
                return { icon: Info, color: "text-blue-500", glow: "shadow-[0_0_10px_rgba(59,130,246,0.3)]" };
        }
    };

    const styles = getSeverityStyles(alert.severity);
    const Icon = styles.icon;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={cn(
                "group relative p-4 border-l-4 transition-all duration-500 bg-[#020617]/40 backdrop-blur-md overflow-hidden hover:-translate-y-1 hover:bg-[#020617]/80 hover:shadow-2xl rounded-r-xl border-y border-r border-[#ffffff05]",
                !alert.isRead ? `border-${styles.color.split('-')[1]}-500 ${styles.glow}` : "border-white/10 opacity-60 hover:opacity-100"
            )}
        >
            {/* Hover Glare Line */}
            <div className={cn(
                "absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
            )} />

            <div className="flex gap-4 relative z-10">
                <div className="flex flex-col items-center pt-1">
                    <div className="relative p-2 rounded-full bg-white/[0.03] border border-white/5 mb-2 group-hover:scale-110 transition-transform duration-500">
                        <Icon className={cn("w-4 h-4 opacity-90", styles.color)} />
                        <div className={cn("absolute inset-0 rounded-full blur-md opacity-0 group-hover:opacity-50 transition-opacity", styles.glow)} />
                    </div>
                    {!alert.isRead && <div className={cn("w-1.5 h-1.5 rounded-full animate-ping", `bg-${styles.color.split('-')[1]}-500`, styles.glow)} />}
                </div>

                <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center justify-between mb-2">
                        <span className={cn("text-[9px] font-black tracking-widest uppercase px-2 py-0.5 rounded-sm bg-white/[0.03] border border-white/5", styles.color)}>
                            [{alert.severity}]
                        </span>
                        <span className="text-slate-500 text-[8px] font-black uppercase tracking-[0.2em] group-hover:text-slate-300 transition-colors">
                            {formatDistanceToNow(new Date(alert.createdAt), { addSuffix: true })}
                        </span>
                    </div>
                    <h4 className="text-[12px] font-bold text-white tracking-widest uppercase mb-1.5 truncate group-hover:drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] transition-all">
                        {alert.title}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono tracking-wide leading-relaxed line-clamp-2">
                        {alert.description}
                    </p>
                </div>

                {!alert.isRead && (
                    <button
                        onClick={() => onMarkRead(alert.id)}
                        className="text-slate-600 hover:text-white transition-colors p-2 -mr-2 opacity-0 group-hover:opacity-100 flex self-center hover:scale-125 duration-300"
                    >
                        <CheckCircle2 className="w-5 h-5 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                    </button>
                )}
            </div>
        </motion.div>
    );
};
