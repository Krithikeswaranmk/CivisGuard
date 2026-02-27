"use client";

import React from "react";
import { ShieldCheck, ShieldAlert, ShieldX, Zap, ChevronRight, Box, Clock } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface AppRowProps {
    app: any;
    onClick: () => void;
}

export const AppRow = ({ app, onClick }: AppRowProps) => {
    const getRiskStyles = (level: string) => {
        switch (level) {
            case "CRITICAL": return { color: "text-red-500", border: "border-red-500/20", glow: "shadow-[inset_4px_0_0_rgb(239,68,68)]", icon: ShieldX };
            case "HIGH": return { color: "text-orange-500", border: "border-orange-500/20", glow: "shadow-[inset_4px_0_0_rgb(249,115,22)]", icon: ShieldAlert };
            case "MEDIUM": return { color: "text-yellow-500", border: "border-yellow-500/20", glow: "shadow-[inset_4px_0_0_rgb(234,179,8)]", icon: Zap };
            default: return { color: "text-blue-500", border: "border-blue-500/20", glow: "shadow-[inset_4px_0_0_rgb(59,130,246)]", icon: ShieldCheck };
        }
    };

    const styles = getRiskStyles(app.riskLevel);
    const RiskIcon = styles.icon;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.98, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            onClick={onClick}
            className={cn(
                "group flex items-center justify-between p-4 bg-[#020617]/60 hover:bg-[#020617]/90 backdrop-blur-2xl border border-white/5 hover:border-white/20 rounded-2xl transition-all duration-500 cursor-pointer relative overflow-hidden",
                `hover:${styles.glow}`
            )}
        >
            {/* Background Hover Effect */}
            <div className={`absolute inset-0 bg-gradient-to-r from-${styles.color.split('-')[1]}/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none`} />

            {/* Left Box: Identity */}
            <div className="flex items-center gap-5 relative z-10 w-[30%]">
                <div className={cn("relative w-10 h-10 flex items-center justify-center rounded-xl bg-[#0f172a] border border-white/10 group-hover:border-white/30 transition-all duration-500 overflow-hidden shadow-inner", `group-hover:shadow-[0_0_20px_${styles.color.replace('text-', '')}]`)}>
                    <div className={cn("absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity", styles.color.replace('text-', 'bg-'))} />
                    <Box className={cn("w-5 h-5 opacity-90 relative z-10 drop-shadow-[0_0_8px_currentColor]", styles.color)} />
                </div>
                <div className="flex flex-col">
                    <span className="text-[13px] font-black text-white tracking-[0.2em] uppercase truncate drop-shadow-[0_0_10px_rgba(255,255,255,0.2)]">{app.appName}</span>
                    <span className="text-[9px] font-mono text-slate-500 truncate group-hover:text-slate-400 transition-colors">{app.appIdentifier}</span>
                </div>
            </div>

            {/* Middle Data: Risk Score & Permissions */}
            <div className="flex items-center justify-center gap-12 relative z-10 w-[40%]">
                <div className="flex flex-col items-center">
                    <span className={cn("text-2xl font-mono font-black leading-none drop-shadow-[0_0_15px_currentColor]", styles.color)}>{app.riskScore}</span>
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1.5 group-hover:text-slate-400 transition-colors">Hazard Index</span>
                </div>
                <div className="w-px h-10 bg-gradient-to-b from-transparent via-white/10 to-transparent group-hover:via-white/20 transition-colors" />
                <div className="flex flex-col items-center">
                    <span className="text-xl font-mono font-bold text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">{app.permissionCount}</span>
                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1.5 group-hover:text-slate-400 transition-colors">Active Vectors</span>
                </div>
            </div>

            {/* Right Box: Status & Time */}
            <div className="flex items-center justify-end gap-6 relative z-10 w-[30%]">
                <div className="flex flex-col items-end">
                    <div className={cn("flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/5 rounded-full text-[9px] font-black uppercase tracking-widest drop-shadow-[0_0_10px_currentColor]", styles.color)}>
                        <RiskIcon className="w-3.5 h-3.5" />
                        {app.riskLevel}
                    </div>
                </div>
                <div className="w-10 h-10 rounded-full border border-white/5 flex items-center justify-center bg-white/[0.02] group-hover:bg-white/10 group-hover:border-white/20 transition-all duration-500 hover:scale-110">
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white" />
                </div>
            </div>
        </motion.div>
    );
};
