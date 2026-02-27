"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import {
    Settings, User, Shield, Bell, Moon, Sun, Globe,
    Lock, Smartphone, LogOut, ChevronRight, ToggleLeft, ToggleRight,
    Palette, Database, Mail, Key
} from "lucide-react";
import { cn } from "@/lib/utils";

const settingsSections = [
    {
        title: "Profile",
        icon: User,
        color: "blue",
        items: [
            { id: "display_name", label: "Display Name", type: "text", description: "Your public display name" },
            { id: "email_notifications", label: "Email Notifications", type: "toggle", description: "Receive alerts via email" },
            { id: "weekly_digest", label: "Weekly Privacy Digest", type: "toggle", description: "Weekly summary of your privacy status" },
        ]
    },
    {
        title: "Security",
        icon: Shield,
        color: "emerald",
        items: [
            { id: "mfa", label: "Multi-Factor Authentication", type: "toggle", description: "Require MFA for login" },
            { id: "session_timeout", label: "Auto Session Timeout", type: "select", description: "Automatically log out after inactivity", options: ["15 min", "30 min", "1 hour", "4 hours"] },
            { id: "login_alerts", label: "Login Alerts", type: "toggle", description: "Get notified of new login attempts" },
        ]
    },
    {
        title: "Privacy",
        icon: Lock,
        color: "purple",
        items: [
            { id: "scan_frequency", label: "Auto-Scan Frequency", type: "select", description: "How often to run background scans", options: ["Every 6h", "Every 12h", "Daily", "Weekly"] },
            { id: "data_retention", label: "Data Retention Period", type: "select", description: "How long to keep scan history", options: ["30 days", "90 days", "1 year", "Forever"] },
            { id: "anonymous_analytics", label: "Anonymous Analytics", type: "toggle", description: "Help improve CivisGuard with anonymous usage data" },
        ]
    },
    {
        title: "Appearance",
        icon: Palette,
        color: "orange",
        items: [
            { id: "theme", label: "Theme", type: "select", description: "Application color scheme", options: ["Dark (Default)", "Midnight", "Deep Ocean"] },
            { id: "reduce_motion", label: "Reduce Motion", type: "toggle", description: "Minimize animations for accessibility" },
            { id: "compact_mode", label: "Compact Mode", type: "toggle", description: "Denser UI layout" },
        ]
    },
];

const colorMap: Record<string, { bg: string; border: string; text: string }> = {
    blue: { bg: "bg-blue-500/10", border: "border-blue-500/20", text: "text-blue-400" },
    emerald: { bg: "bg-emerald-500/10", border: "border-emerald-500/20", text: "text-emerald-400" },
    purple: { bg: "bg-purple-500/10", border: "border-purple-500/20", text: "text-purple-400" },
    orange: { bg: "bg-orange-500/10", border: "border-orange-500/20", text: "text-orange-400" },
};

export default function ControlsPage() {
    const { data: session } = useSession();
    const [toggleStates, setToggleStates] = useState<Record<string, boolean>>({
        email_notifications: true,
        weekly_digest: false,
        mfa: false,
        login_alerts: true,
        anonymous_analytics: false,
        reduce_motion: false,
        compact_mode: false,
    });
    const [selectStates, setSelectStates] = useState<Record<string, string>>({
        session_timeout: "30 min",
        scan_frequency: "Daily",
        data_retention: "90 days",
        theme: "Dark (Default)",
    });

    const handleToggle = (id: string) => {
        setToggleStates(prev => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-slate-500/10 flex items-center justify-center border border-slate-500/20 shadow-[0_0_30px_rgba(148,163,184,0.1)]">
                        <Settings className="w-7 h-7 text-slate-400" />
                    </div>
                    <div>
                        <h1 className="text-[14px] font-black text-white uppercase tracking-[0.5em]">Mission Control</h1>
                        <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mt-1">
                            Configuration & preferences
                        </p>
                    </div>
                </div>
            </div>

            {/* User Card */}
            <div className="p-6 bg-white/[0.02] border border-white/5 rounded-2xl flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                        {session?.user?.image ? (
                            <img src={session.user.image} alt="" className="w-full h-full rounded-2xl object-cover" />
                        ) : (
                            <User className="w-6 h-6 text-blue-400" />
                        )}
                    </div>
                    <div>
                        <h3 className="text-white text-sm font-bold">{session?.user?.name || "User"}</h3>
                        <p className="text-slate-500 text-[10px] font-mono">{session?.user?.email || "—"}</p>
                    </div>
                </div>
                <button
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="flex items-center gap-2 px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-[9px] font-black text-red-400 uppercase tracking-widest hover:bg-red-500/20 transition-all"
                >
                    <LogOut className="w-3 h-3" />
                    Sign Out
                </button>
            </div>

            {/* Settings Sections */}
            {settingsSections.map((section, sIdx) => {
                const colors = colorMap[section.color] || colorMap.blue;
                return (
                    <motion.div
                        key={section.title}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: sIdx * 0.08 }}
                        className="space-y-3"
                    >
                        <div className="flex items-center gap-3 mb-4">
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center border", colors.bg, colors.border)}>
                                <section.icon className={cn("w-4 h-4", colors.text)} />
                            </div>
                            <span className="text-[11px] font-black text-white uppercase tracking-[0.3em]">{section.title}</span>
                        </div>

                        <div className="bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden divide-y divide-white/5">
                            {section.items.map((item) => (
                                <div key={item.id} className="flex items-center justify-between p-5 hover:bg-white/[0.02] transition-all">
                                    <div>
                                        <h4 className="text-white text-xs font-bold">{item.label}</h4>
                                        <p className="text-slate-600 text-[9px] mt-0.5">{item.description}</p>
                                    </div>

                                    {item.type === "toggle" && (
                                        <button
                                            onClick={() => handleToggle(item.id)}
                                            className="focus:outline-none"
                                        >
                                            {toggleStates[item.id] ? (
                                                <ToggleRight className="w-8 h-8 text-blue-500" />
                                            ) : (
                                                <ToggleLeft className="w-8 h-8 text-slate-600" />
                                            )}
                                        </button>
                                    )}

                                    {item.type === "select" && (
                                        <select
                                            value={selectStates[item.id] || item.options?.[0]}
                                            onChange={(e) => setSelectStates(prev => ({ ...prev, [item.id]: e.target.value }))}
                                            className="bg-white/[0.04] border border-white/10 rounded-xl px-3 py-2 text-[10px] text-white font-bold focus:outline-none focus:border-blue-500/30 appearance-none cursor-pointer"
                                        >
                                            {item.options?.map(opt => (
                                                <option key={opt} value={opt} className="bg-[#0a0f1c] text-white">{opt}</option>
                                            ))}
                                        </select>
                                    )}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                );
            })}

            {/* Danger Zone */}
            <div className="p-6 bg-red-500/[0.03] border border-red-500/10 rounded-2xl">
                <h3 className="text-[11px] font-black text-red-400 uppercase tracking-[0.3em] mb-4">Danger Zone</h3>
                <div className="flex items-center justify-between">
                    <div>
                        <h4 className="text-white text-xs font-bold">Delete Account & Data</h4>
                        <p className="text-slate-500 text-[9px] mt-0.5">Permanently delete your account, all scans, and associated data.</p>
                    </div>
                    <button className="px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-[9px] font-black text-red-400 uppercase tracking-widest hover:bg-red-500/20 transition-all">
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    );
}
