"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    Grid,
    Bell,
    BrainCircuit,
    Lightbulb,
    Search,
    Settings,
    ShieldCheck,
    FileCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

const commandItems = [
    { name: "Console", href: "/dashboard", icon: LayoutDashboard },
    { name: "Signals", href: "/dashboard/apps", icon: Grid },
    { name: "Alerts", href: "/dashboard/alerts", icon: Bell },
    { name: "Intelligence", href: "/dashboard/behavior", icon: BrainCircuit },
    { name: "Insights", href: "/dashboard/recommendations", icon: Lightbulb },
    { name: "ToS Analyzer", href: "/dashboard/policy-intelligence", icon: FileCheck },
    { name: "Deep Scan", href: "/dashboard/scan", icon: Search },
    { name: "Control", href: "/dashboard/settings", icon: Settings },
];

export default function CommandBar() {
    const pathname = usePathname();
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    return (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] group/nav">
            <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: "spring", damping: 25, stiffness: 120 }}
                className="flex items-center gap-1 p-1 bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            >
                {/* Brand Logo / Home */}
                <Link href="/dashboard" className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.3)] hover:scale-105 transition-transform active:scale-95 group/logo">
                    <ShieldCheck className="w-4 h-4 text-white group-hover:rotate-12 transition-transform" />
                </Link>

                <div className="h-4 w-px bg-white/10 mx-1" />

                {/* Nav Items */}
                <div className="flex items-center gap-0.5">
                    {commandItems.map((item, idx) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onMouseEnter={() => setHoveredIndex(idx)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                className={cn(
                                    "relative px-4 py-2.5 rounded-full transition-all duration-300 flex items-center gap-2 group",
                                    isActive ? "text-white" : "text-slate-500 hover:text-white"
                                )}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="nav-pill"
                                        className="absolute inset-0 bg-white/5 rounded-full z-0"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                                <item.icon className={cn(
                                    "w-4 h-4 relative z-10 transition-all duration-300",
                                    isActive ? "scale-110 text-white" : "group-hover:scale-110 group-hover:-translate-y-0.5"
                                )} />
                                <span className={cn(
                                    "text-[10px] font-black uppercase tracking-[0.15em] relative z-10 overflow-hidden transition-all duration-300",
                                    (isActive || hoveredIndex === idx) ? "max-w-[120px] opacity-100 ml-1" : "max-w-0 opacity-0"
                                )}>
                                    {item.name}
                                </span>
                            </Link>
                        );
                    })}
                </div>

                <div className="h-4 w-px bg-white/10 mx-1" />

                {/* Status Indicator */}
                <div className="px-3 flex items-center gap-2">
                    <div className="flex gap-0.5">
                        <div className="w-0.5 h-2 rounded-full bg-blue-500/40" />
                        <div className="w-0.5 h-2 rounded-full bg-blue-500 animate-bounce" style={{ animationDuration: '0.8s' }} />
                        <div className="w-0.5 h-2 rounded-full bg-blue-500/40" />
                    </div>
                </div>
            </motion.div>

            {/* Context Hub Hint */}
            <div className="absolute -top-10 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-[#020617] border border-white/5 rounded-full text-[8px] text-slate-500 uppercase tracking-[0.3em] font-black opacity-0 group-hover/nav:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
                Signal Command Hub 1.2
            </div>
        </div>
    );
}
