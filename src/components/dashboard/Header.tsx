"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { ChevronRight, Sun, Moon, Bell, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";
import { useSocket } from "@/lib/providers/SocketProvider";
import { cn } from "@/lib/utils";
import UserMenu from "./UserMenu";
import ThemeToggle from "./ThemeToggle";
import { useQuery } from "@tanstack/react-query";
import { UnreadBadge } from "./UnreadBadge";
import { NotificationDropdown } from "./NotificationDropdown";

export default function Header() {
    const pathname = usePathname() || "";
    const { isConnected } = useSocket();

    const { data } = useQuery({
        queryKey: ["alerts", { unreadOnly: true }],
        queryFn: async () => {
            const res = await fetch("/api/alerts?unreadOnly=true&limit=1");
            return res.json();
        },
        refetchInterval: 30000, // Background poll every 30s as fallback
    });

    const unreadCount = data?.unreadCount || 0;

    // Breadcrumb logic
    const paths = pathname.split("/").filter(Boolean);

    return (
        <header className="fixed top-4 right-4 left-4 z-40 h-14 bg-[#020617]/50 backdrop-blur-3xl border-[0.5px] border-white/10 px-6 rounded-2xl flex items-center justify-between shadow-[0_10px_40px_rgba(0,0,0,0.5)] overflow-hidden group">
            {/* Animated Bottom Border Glow */}
            <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700 shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
            <div className="absolute inset-0 bg-white/[0.01] pointer-events-none" />

            {/* Breadcrumbs & Title */}
            <div className="flex items-center gap-4 relative z-10">
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-500/10 rounded-xl flex items-center justify-center border border-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.2)] group-hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all">
                        <ShieldCheck className="w-4 h-4 text-blue-400 drop-shadow-[0_0_5px_rgba(96,165,250,0.8)]" />
                    </div>
                </div>

                <div className="h-4 w-px bg-white/10" />

                <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
                    {paths.map((path, idx) => (
                        <React.Fragment key={path}>
                            <span className={cn(
                                "transition-all duration-300",
                                idx === paths.length - 1 ? "text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 drop-shadow-[0_0_8px_rgba(255,255,255,0.3)]" : "hover:text-white cursor-pointer"
                            )}>
                                {path.replace(/-/g, " ")}
                            </span>
                            {idx < paths.length - 1 && <ChevronRight className="w-3 h-3 text-slate-700" />}
                        </React.Fragment>
                    ))}
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-6 relative z-10">
                {/* Connection Status */}
                <div className="hidden md:flex items-center gap-3 bg-white/[0.02] px-3 py-1.5 rounded-full border border-white/5">
                    <div className="relative flex items-center justify-center">
                        <div className={cn(
                            "absolute w-2.5 h-2.5 rounded-full animate-ping opacity-50",
                            isConnected ? "bg-emerald-400" : "bg-rose-400"
                        )} />
                        <div className={cn(
                            "w-1.5 h-1.5 rounded-full relative z-10",
                            isConnected ? "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,1)]" : "bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,1)]"
                        )} />
                    </div>
                    <span className={cn(
                        "text-[8px] font-black uppercase tracking-widest",
                        isConnected ? "text-emerald-400" : "text-rose-400"
                    )}>
                        {isConnected ? "Neural Link Active" : "Link Degraded"}
                    </span>
                </div>

                <div className="h-5 w-px bg-white/10" />

                <div className="flex items-center gap-3">
                    <NotificationDropdown />
                    <ThemeToggle />
                    <div className="h-5 w-px bg-white/10 mx-1" />
                    <UserMenu />
                </div>
            </div>
        </header>
    );
}
