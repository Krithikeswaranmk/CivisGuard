"use client";

import React, { useState } from "react";
import { LogOut, User, Shield, ChevronDown } from "lucide-react";
import { signOut } from "next-auth/react";
import { useAuth } from "@/lib/hooks/useAuth";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function UserMenu() {
    const { user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-3 p-1 pr-3 rounded-full hover:bg-slate-900 transition-colors border border-transparent hover:border-slate-800"
            >
                <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-sm text-white border border-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.3)]">
                    {user?.name?.[0] || user?.email?.[0].toUpperCase() || "U"}
                </div>
                <div className="hidden md:block text-left">
                    <div className="text-xs font-bold text-white line-clamp-1">{user?.name || "User"}</div>
                    <div className="text-[10px] text-slate-500 line-clamp-1">{user?.email}</div>
                </div>
                <ChevronDown className={cn("w-4 h-4 text-slate-500 transition-transform", isOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <>
                        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                        <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.95 }}
                            className="absolute top-full right-0 mt-2 w-56 bg-slate-950 border border-slate-900 rounded-2xl shadow-2xl p-2 z-50 backdrop-blur-xl"
                        >
                            <div className="px-4 py-3 border-b border-slate-900 mb-2">
                                <div className="text-xs font-bold text-white uppercase tracking-widest opacity-50">Account</div>
                            </div>

                            <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-all">
                                <User className="w-4 h-4" />
                                Profile
                            </button>

                            <button className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-slate-400 hover:text-white hover:bg-slate-900 rounded-xl transition-all">
                                <Shield className="w-4 h-4" />
                                Security Settings
                            </button>

                            <div className="my-2 border-t border-slate-900" />

                            <button
                                onClick={() => signOut({ callbackUrl: "/login" })}
                                className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}
