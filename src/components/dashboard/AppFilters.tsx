"use client";

import React from "react";
import { Search, Filter, ShieldCheck, ShieldAlert, ShieldX, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppFiltersProps {
    search: string;
    setSearch: (s: string) => void;
    riskLevel: string | null;
    setRiskLevel: (r: string | null) => void;
}

export const AppFilters = ({ search, setSearch, riskLevel, setRiskLevel }: AppFiltersProps) => {
    const riskLevels = [
        { id: "LOW", label: "Low Risk", icon: ShieldCheck, color: "text-emerald-400" },
        { id: "MEDIUM", label: "Medium", icon: Zap, color: "text-yellow-400" },
        { id: "HIGH", label: "High Risk", icon: ShieldAlert, color: "text-orange-400" },
        { id: "CRITICAL", label: "Critical", icon: ShieldX, color: "text-red-400" },
    ];

    return (
        <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 group-focus-within:text-blue-400 transition-colors" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search neural identifiers..."
                    className="w-full pl-11 pr-4 py-3 bg-white/[0.02] border border-white/5 rounded-2xl text-xs font-medium text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 focus:bg-white/[0.05] transition-all"
                />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0 no-scrollbar">
                <button
                    onClick={() => setRiskLevel(null)}
                    className={cn(
                        "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all whitespace-nowrap",
                        !riskLevel
                            ? "bg-blue-500/10 border-blue-500/30 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
                            : "bg-white/[0.02] border-white/5 text-slate-500 hover:border-white/10"
                    )}
                >
                    All Signals
                </button>
                {riskLevels.map((level) => (
                    <button
                        key={level.id}
                        onClick={() => setRiskLevel(level.id)}
                        className={cn(
                            "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center gap-2 whitespace-nowrap",
                            riskLevel === level.id
                                ? `bg-white/[0.05] border-white/20 ${level.color} shadow-[0_0_20px_rgba(0,0,0,0.3)]`
                                : "bg-white/[0.02] border-white/5 text-slate-500 hover:border-white/10"
                        )}
                    >
                        <level.icon className="w-3 h-3" />
                        {level.label}
                    </button>
                ))}
            </div>
        </div>
    );
};
