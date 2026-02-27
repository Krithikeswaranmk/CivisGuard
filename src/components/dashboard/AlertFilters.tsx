"use client";

import React from "react";
import { Filter, Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlertFiltersProps {
    severity: string | null;
    setSeverity: (val: string | null) => void;
    unreadOnly: boolean;
    setUnreadOnly: (val: boolean) => void;
}

export const AlertFilters = ({ severity, setSeverity, unreadOnly, setUnreadOnly }: AlertFiltersProps) => {
    const severities = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

    return (
        <div className="flex flex-wrap items-center gap-3 mb-6 p-4 bg-white/[0.02] border border-white/5 rounded-2xl">
            <div className="flex items-center gap-2 text-slate-500">
                <Filter className="w-3.5 h-3.5" />
                <span className="text-[9px] font-black uppercase tracking-widest">Filters</span>
            </div>

            <div className="h-4 w-px bg-white/10 mx-1" />

            <div className="flex gap-1.5">
                <button
                    onClick={() => setSeverity(null)}
                    className={cn(
                        "px-3 py-1 rounded-lg text-[10px] font-bold transition-all border",
                        severity === null
                            ? "bg-blue-500/10 border-blue-500/30 text-blue-400"
                            : "bg-transparent border-transparent text-slate-500 hover:text-white"
                    )}
                >
                    ALL
                </button>
                {severities.map((s) => (
                    <button
                        key={s}
                        onClick={() => setSeverity(s)}
                        className={cn(
                            "px-3 py-1 rounded-lg text-[10px] font-bold transition-all border",
                            severity === s
                                ? "bg-white/10 border-white/20 text-white"
                                : "bg-transparent border-transparent text-slate-500 hover:text-white"
                        )}
                    >
                        {s}
                    </button>
                ))}
            </div>

            <div className="flex-1" />

            <button
                onClick={() => setUnreadOnly(!unreadOnly)}
                className={cn(
                    "flex items-center gap-2 px-3 py-1 rounded-lg text-[10px] font-bold transition-all border",
                    unreadOnly
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                        : "bg-transparent border-transparent text-slate-500 hover:text-white"
                )}
            >
                {unreadOnly ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {unreadOnly ? "UNREAD ONLY" : "SHOW ALL"}
            </button>
        </div>
    );
};
