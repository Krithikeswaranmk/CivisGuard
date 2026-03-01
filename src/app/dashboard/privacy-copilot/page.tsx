"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Brain, Shield, RefreshCw } from "lucide-react";
import SnapshotCard from "./components/SnapshotCard";
import ChatInterface from "./components/ChatInterface";
import LiveStatsPanel from "./components/LiveStatsPanel";

export default function PrivacyCopilotPage() {
    const [snapshot, setSnapshot] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchSnapshot = async () => {
        setRefreshing(true);
        try {
            const res = await fetch("/api/privacy-copilot/snapshot");
            const data = await res.json();
            setSnapshot(data);
        } catch (error) {
            console.error("Failed to fetch snapshot:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchSnapshot();
    }, []);

    if (loading && !snapshot) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
                <div className="w-16 h-16 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] animate-pulse">Initializing Copilot Intelligence...</p>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-[1600px] mx-auto space-y-8 min-h-screen">
            {/* Header Section */}
            <header className="flex items-center justify-between mb-12">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-blue-600/10 rounded-[24px] flex items-center justify-center border border-blue-500/20 shadow-[0_0_30px_rgba(37,99,235,0.1)]">
                        <Brain size={32} className="text-blue-500" />
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-3xl font-black text-white tracking-tighter uppercase">Privacy Copilot</h1>
                            <span className="text-[10px] bg-blue-600 px-2 py-0.5 rounded-md text-white font-black uppercase tracking-widest">v1.2_BETA</span>
                        </div>
                        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] flex items-center gap-2">
                            <Shield size={12} className="text-blue-500" />
                            Context-Aware Privacy Intelligence Engine
                        </p>
                    </div>
                </div>

                <button
                    onClick={fetchSnapshot}
                    disabled={refreshing}
                    className="flex items-center gap-3 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group"
                >
                    <RefreshCw size={14} className={`text-slate-400 group-hover:text-white transition-all ${refreshing ? 'animate-spin' : ''}`} />
                    <span className="text-[10px] font-black text-slate-400 group-hover:text-white uppercase tracking-widest">Recalculate Snapshot</span>
                </button>
            </header>

            {/* Top Section: Snapshot Card */}
            <SnapshotCard snapshot={snapshot} refreshing={refreshing} />

            {/* Core Interaction Section */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Middle: Chat Interface */}
                <div className="lg:col-span-3">
                    <ChatInterface snapshot={snapshot} />
                </div>

                {/* Right Panel: Live Stats */}
                <div className="lg:col-span-1">
                    <LiveStatsPanel snapshot={snapshot} />
                </div>
            </div>
        </div>
    );
}
