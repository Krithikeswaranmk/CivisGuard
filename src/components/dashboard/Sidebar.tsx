"use client";

import React, { useState } from "react";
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
    FileCheck,
    Lock,
    ChevronLeft,
    ChevronRight,
    Fingerprint,
    Brain
} from "lucide-react";
import { cn } from "@/lib/utils";

const mainNavItems = [
    { name: "Console", href: "/dashboard", icon: LayoutDashboard },
    { name: "Privacy Copilot", href: "/dashboard/privacy-copilot", icon: Brain },
    { name: "Digital Profile", href: "/digital-profile", icon: Fingerprint }, // Map to full forensic experience
    { name: "Policy Intelligence", href: "/dashboard/policy-intelligence", icon: FileCheck },
    { name: "Password Vault", href: "/dashboard/vault", icon: Lock, highlight: true },
];

const secondaryNavItems = [
    { name: "Signals", href: "/dashboard/apps", icon: Grid },
    { name: "Alerts", href: "/dashboard/alerts", icon: Bell },
    { name: "Intelligence", href: "/dashboard/behavior", icon: BrainCircuit },
    { name: "Insights", href: "/dashboard/recommendations", icon: Lightbulb },
];

const bottomNavItems = [
    { name: "Control", href: "/dashboard/settings", icon: Settings },
];

export default function Sidebar() {
    const pathname = usePathname();
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <motion.aside
            initial={false}
            animate={{ width: isCollapsed ? 80 : 260 }}
            className="fixed left-0 top-0 bottom-0 z-50 bg-[#020617]/80 backdrop-blur-3xl border-r border-white/10 flex flex-col transition-all duration-300 shadow-[20px_0_50px_rgba(0,0,0,0.5)]"
        >
            {/* Header / Brand */}
            <div className="p-6 flex items-center justify-between">
                <Link href="/dashboard" className="flex items-center gap-3 group/logo">
                    <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.3)] group-hover/logo:scale-105 transition-transform border border-blue-400/20">
                        <ShieldCheck className="w-5 h-5 text-white" />
                    </div>
                    {!isCollapsed && (
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="text-lg font-black text-white tracking-tighter uppercase"
                        >
                            Civis<span className="text-blue-500">Guard</span>
                        </motion.span>
                    )}
                </Link>
            </div>

            {/* Collapse Toggle */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-20 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center border border-white/10 shadow-lg text-white hover:scale-110 transition-transform active:scale-95 z-20"
            >
                {isCollapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
            </button>

            {/* Navigation */}
            <div className="flex-1 px-3 py-6 space-y-8 overflow-y-auto no-scrollbar">
                {/* Main Section */}
                <div className="space-y-1">
                    {!isCollapsed && (
                        <div className="px-4 mb-4">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Core Intelligence</span>
                        </div>
                    )}
                    {mainNavItems.map((item) => (
                        <NavItem key={item.href} item={item} isActive={pathname === item.href} isCollapsed={isCollapsed} />
                    ))}
                </div>

                {/* Signals Section */}
                <div className="space-y-1">
                    {!isCollapsed && (
                        <div className="px-4 mb-4">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Signal Mesh</span>
                        </div>
                    )}
                    {secondaryNavItems.map((item) => (
                        <NavItem key={item.href} item={item} isActive={pathname === item.href} isCollapsed={isCollapsed} />
                    ))}
                </div>
            </div>

            {/* Bottom Section */}
            <div className="p-3 border-t border-white/5 space-y-1">
                {bottomNavItems.map((item) => (
                    <NavItem key={item.href} item={item} isActive={pathname === item.href} isCollapsed={isCollapsed} />
                ))}
            </div>
        </motion.aside>
    );
}

function NavItem({ item, isActive, isCollapsed }: { item: any, isActive: boolean, isCollapsed: boolean }) {
    return (
        <Link
            href={item.href}
            className={cn(
                "group relative flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300",
                isActive
                    ? "bg-blue-600/10 text-white shadow-[0_0_20px_rgba(37,99,235,0.1)] border border-blue-500/20"
                    : "text-slate-500 hover:text-white hover:bg-white/5"
            )}
        >
            <item.icon className={cn(
                "w-5 h-5 transition-all duration-300",
                isActive ? "text-blue-400 drop-shadow-[0_0_8px_rgba(96,165,250,0.5)]" : "group-hover:text-slate-300"
            )} />

            {!isCollapsed && (
                <motion.span
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={cn(
                        "text-xs font-black uppercase tracking-widest",
                        isActive ? "text-white" : "text-slate-500"
                    )}
                >
                    {item.name}
                </motion.span>
            )}

            {/* Active Glow */}
            {isActive && (
                <div className="absolute left-0 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_15px_rgba(59,130,246,1)]" />
            )}

            {/* Tooltip for Collapsed State */}
            {isCollapsed && (
                <div className="absolute left-full ml-4 px-3 py-1.5 bg-[#020617] border border-white/10 rounded-lg text-[10px] font-black text-white uppercase tracking-widest opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50 shadow-2xl">
                    {item.name}
                </div>
            )}
        </Link>
    );
}
