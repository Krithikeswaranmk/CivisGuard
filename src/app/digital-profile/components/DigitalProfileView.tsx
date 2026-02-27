"use client";

import React, { useState } from "react";
import {
    Copy, ShieldCheck, ShieldAlert, ShieldX,
    Eye, Activity, User, CheckCircle2, AlertTriangle,
    Info, ChevronDown, Youtube, Mail, Globe,
    Lock, Fingerprint, Sparkles, BarChart3, Clock,
    TrendingUp, Hash, Zap, Layers, CircleDot,
    Instagram, Twitter, Share2, MousePointer2,
    Moon, Sunrise, Sunset
} from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";
import ReactECharts from "echarts-for-react";

export const DigitalProfileView = ({ data }: { data?: any }) => {
    const [copied, setCopied] = useState(false);
    const [imgError, setImgError] = useState(false);
    const [expandedInsight, setExpandedInsight] = useState<number | null>(null);
    const [activeTab, setActiveTab] = useState<"insights" | "interests" | "activity" | "footprint">("insights");

    // Parallax values
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const springX = useSpring(mouseX, { stiffness: 100, damping: 30 });
    const springY = useSpring(mouseY, { stiffness: 100, damping: 30 });
    const rotateX = useTransform(springY, [-0.5, 0.5], [15, -15]);
    const rotateY = useTransform(springX, [-0.5, 0.5], [-15, 15]);

    const handleMouseMove = (e: React.MouseEvent) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        mouseX.set(x);
        mouseY.set(y);
    };

    const handleMouseLeave = () => {
        mouseX.set(0);
        mouseY.set(0);
    };

    // data is now a UnifiedProfile from cross-platform-analytics.ts
    const identity = data?.identity ?? {};
    const metrics = data?.metrics ?? {};
    const temporal = data?.temporal ?? {};
    const interests = data?.interests ?? {};
    const insights = data?.insights ?? [];
    const osint = data?.osint ?? null;
    const platforms = data?.platformDetails ?? {};
    const scannedAt = data?.scannedAt ? new Date(data.scannedAt).toLocaleString() : "Just now";

    const globalPrivacyScore = metrics?.globalPrivacyScore ?? 50;
    const activityIntensity = metrics?.activityIntensity ?? 0;
    const totalEngagement = metrics?.totalEngagementVolume ?? 0;
    const interestDiversity = metrics?.interestDiversity ?? 0;
    const publicVisibility = metrics?.publicVisibility ?? 0;

    const handleCopy = () => {
        const idText = identity?.email ? `DG-${btoa(identity.email).slice(0, 8)}` : "DG-UNKNOWN";
        navigator.clipboard.writeText(idText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const getScoreStyle = (score: number) => {
        if (score >= 80) return { text: "text-emerald-400", glow: "shadow-[0_0_40px_rgba(16,185,129,0.25)]", gradient: ["#34d399", "#38bdf8"], label: "Safe" };
        if (score >= 60) return { text: "text-sky-400", glow: "shadow-[0_0_40px_rgba(56,189,248,0.25)]", gradient: ["#38bdf8", "#818cf8"], label: "Good" };
        if (score >= 40) return { text: "text-amber-400", glow: "shadow-[0_0_40px_rgba(251,191,36,0.25)]", gradient: ["#fbbf24", "#f59e0b"], label: "Warning" };
        return { text: "text-rose-400", glow: "shadow-[0_0_40px_rgba(251,113,133,0.25)]", gradient: ["#fb7185", "#f43f5e"], label: "Critical" };
    };

    const privacyStyle = getScoreStyle(globalPrivacyScore);

    const scoreDonut = (value: number, colors: string[]) => ({
        series: [{
            type: 'pie', radius: ['72%', '92%'], silent: true, label: { show: false },
            data: [
                { value, itemStyle: { color: { type: 'linear', x: 0, y: 0, x2: 1, y2: 1, colorStops: [{ offset: 0, color: colors[0] }, { offset: 1, color: colors[1] }] }, shadowBlur: 15, shadowColor: colors[0] + '80' } },
                { value: 100 - value, itemStyle: { color: 'rgba(255,255,255,0.03)' } }
            ]
        }]
    });

    const heatmapOption = {
        tooltip: { formatter: (p: any) => `Hour ${p.value[0]}:00 — Density Index: ${p.value[2]}` },
        grid: { left: 50, right: 10, top: 10, bottom: 30 },
        xAxis: { type: 'category', data: Array.from({ length: 24 }, (_, i) => `${i}h`), axisLabel: { color: '#64748b', fontSize: 9 }, axisLine: { show: false }, splitLine: { show: false } },
        yAxis: { type: 'category', data: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], axisLabel: { color: '#64748b', fontSize: 9 }, axisLine: { show: false }, splitLine: { show: false } },
        visualMap: { show: false, min: 0, max: Math.max(...(temporal?.combinedHeatmap?.map((d: any) => d[2]) ?? [1])), inRange: { color: ['#0f172a', '#1e3a5f', '#38bdf8', '#34d399'] } },
        series: [{ type: 'heatmap', data: temporal?.combinedHeatmap ?? [], itemStyle: { borderRadius: 3, borderColor: '#020617', borderWidth: 2 } }]
    };

    const distributionOption = {
        tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
        series: [{
            type: 'pie', radius: ['45%', '85%'], label: { show: false }, itemStyle: { borderColor: '#020617', borderWidth: 2 },
            data: interests?.platformDistribution?.map((p: any, i: number) => ({
                value: p.percentage, name: p.platform,
                itemStyle: { color: p.platform === "YouTube" ? "#ef4444" : p.platform === "Instagram" ? "#f472b6" : "#38bdf8" }
            })) ?? []
        }]
    };

    const silkRhythmOption = {
        tooltip: { trigger: 'axis', axisPointer: { type: 'line', lineStyle: { color: 'rgba(255,255,255,0.1)', width: 1 } } },
        grid: { left: 20, right: 20, top: 40, bottom: 40, containLabel: false },
        xAxis: {
            type: 'category',
            boundaryGap: false,
            data: Array.from({ length: 24 }, (_, i) => `${i}h`),
            axisLabel: {
                color: '#64748b',
                fontSize: 9,
                formatter: (val: string) => {
                    const h = parseInt(val);
                    if (h === 0) return 'Midnight';
                    if (h === 6) return 'Sunrise';
                    if (h === 12) return 'Noon';
                    if (h === 18) return 'Sunset';
                    if (h % 4 === 0) return val;
                    return '';
                }
            },
            axisLine: { show: false },
            splitLine: { show: true, lineStyle: { color: 'rgba(255,255,255,0.02)', type: 'dashed' } }
        },
        yAxis: { type: 'value', show: false },
        series: [{
            name: 'Daily Pulse',
            type: 'line',
            smooth: 0.6,
            symbol: 'none',
            lineStyle: {
                width: 4,
                color: {
                    type: 'linear', x: 0, y: 0, x2: 1, y2: 0,
                    colorStops: [
                        { offset: 0, color: '#6366f1' }, // Indigo
                        { offset: 0.3, color: '#38bdf8' }, // Sky
                        { offset: 0.6, color: '#f59e0b' }, // Amber
                        { offset: 1, color: '#ec4899' }  // Pink
                    ]
                },
                shadowBlur: 15,
                shadowColor: 'rgba(56, 189, 248, 0.5)'
            },
            areaStyle: {
                color: {
                    type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(56, 189, 248, 0.2)' },
                        { offset: 1, color: 'rgba(56, 189, 248, 0.0)' }
                    ]
                }
            },
            data: temporal?.hourlyIntensity ?? Array(24).fill(0),
            markArea: {
                itemStyle: { color: 'rgba(255, 255, 255, 0.02)' },
                data: [
                    [{ xAxis: '9h', itemStyle: { color: 'rgba(56, 189, 248, 0.03)' } }, { xAxis: '17h' }], // Business hours
                ]
            }
        }]
    };

    const getInsightStyle = (type: string) => {
        switch (type) {
            case "safe": return { icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
            case "warning": return { icon: AlertTriangle, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" };
            case "danger": return { icon: ShieldX, color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" };
            default: return { icon: Info, color: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/20" };
        }
    };

    const v = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } } as any;
    const cv = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } } as any;

    const DigitalSoul = ({ seed, color, avatar, isImgError }: { seed: string, color: string, avatar?: string, isImgError: boolean }) => {
        const hash = seed.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0);
        const hexPath = "M50 5 L90 25 L90 75 L50 95 L10 75 L10 25 Z";

        // Depth layers
        const moveX = useTransform(springX, [-0.5, 0.5], [-10, 10]);
        const moveY = useTransform(springY, [-0.5, 0.5], [-10, 10]);
        const midX = useTransform(springX, [-0.5, 0.5], [-5, 5]);
        const midY = useTransform(springY, [-0.5, 0.5], [-5, 5]);

        return (
            <div className="w-full h-full relative group/soul select-none">
                {/* 1. Background Neural Core (Deepest) */}
                <motion.div style={{ x: midX, y: midY }} className="absolute inset-0 flex items-center justify-center opacity-40">
                    <svg viewBox="0 0 100 100" className="w-48 h-48 blur-2xl">
                        <motion.circle
                            cx="50" cy="50" r="30" fill={color}
                            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 4, repeat: Infinity }}
                        />
                    </svg>
                </motion.div>

                {/* 2. Hexagonal Matrix Cell */}
                <div className="absolute inset-0 flex items-center justify-center">
                    <motion.div
                        initial={{ scale: 0, rotate: -45 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: "spring", stiffness: 200, damping: 20 }}
                        className="relative w-full h-full p-2"
                        style={{ clipPath: `path('${hexPath}')` }}
                    >
                        <div className="w-full h-full bg-[#020617] relative overflow-hidden flex items-center justify-center">
                            {avatar && !isImgError ? (
                                <motion.img
                                    style={{ x: moveX, y: moveY, scale: 1.2 }}
                                    src={avatar}
                                    className="w-full h-full object-cover opacity-80 mix-blend-screen"
                                    onError={() => setImgError(true)}
                                />
                            ) : (
                                <motion.div style={{ x: moveX, y: moveY }} className="relative w-full h-full">
                                    <svg viewBox="0 0 100 100" className="w-full h-full opacity-60">
                                        {Array.from({ length: 3 }).map((_, i) => (
                                            <motion.path
                                                key={i} d={hexPath} fill="none" stroke={color} strokeWidth="0.2"
                                                animate={{ rotate: i * 120, scale: [0.8, 1, 0.8] }}
                                                transition={{ duration: 10 + i * 5, repeat: Infinity, ease: "linear" }}
                                            />
                                        ))}
                                        <motion.text
                                            x="50" y="52" fontSize="6" fill={color} textAnchor="middle" fontWeight="black"
                                            className="font-mono tracking-widest opacity-20"
                                        >
                                            SOUL_01
                                        </motion.text>
                                    </svg>
                                </motion.div>
                            )}

                            {/* Scanning Data HUD (Mid-layer) */}
                            <motion.div style={{ x: midX, y: midY }} className="absolute inset-0 pointer-events-none p-6">
                                <div className="w-full h-full border border-white/5 relative">
                                    <div className="absolute top-0 left-0 w-4 h-0.5 bg-white/20" />
                                    <div className="absolute top-0 left-0 w-0.5 h-4 bg-white/20" />
                                    <div className="absolute top-[-10px] right-0 text-[6px] font-mono text-white/30 tracking-tighter">RA: {hash}</div>
                                </div>
                            </motion.div>

                            <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-transparent opacity-60" />
                        </div>
                    </motion.div>
                </div>

                {/* 3. Outer HUD & Orbitals (Top Layer) */}
                <motion.div style={{ x: rotateY, y: rotateX }} className="absolute inset-0 pointer-events-none z-10">
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                        {/* Interactive Hex Ring */}
                        <motion.path
                            d={hexPath} fill="none" stroke={color} strokeWidth="0.5" strokeDasharray="10 5"
                            className="opacity-20"
                            animate={{ rotate: [0, 360] }}
                            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        />
                        {/* Tracking Crosshair */}
                        <g opacity="0.4">
                            <line x1="10" y1="50" x2="15" y2="50" stroke="white" strokeWidth="0.1" />
                            <line x1="85" y1="50" x2="90" y2="50" stroke="white" strokeWidth="0.1" />
                            <line x1="50" y1="10" x2="50" y2="15" stroke="white" strokeWidth="0.1" />
                            <line x1="50" y1="85" x2="50" y2="90" stroke="white" strokeWidth="0.1" />
                        </g>
                    </svg>
                </motion.div>

                {/* Chromatic Abrerration Hover Effect */}
                <div className="absolute inset-0 bg-blue-500/10 mix-blend-screen opacity-0 group-hover/soul:opacity-100 transition-opacity duration-300 pointer-events-none blur-sm" />
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-[#020617] p-4 md:p-8 xl:p-10 pb-32 relative overflow-hidden selection:bg-blue-500/30">
            <style jsx global>{`
                @keyframes scan { from { transform: translateY(-100%); } to { transform: translateY(100%); } }
                .bg-scan-lines { background: linear-gradient(to bottom, transparent, #fff 50%, transparent); background-size: 100% 4px; animation: scan 4s linear infinite; }
            `}</style>

            {/* Background Gradients */}
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-900/10 blur-[180px] rounded-full pointer-events-none" />
            <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-purple-900/10 blur-[150px] rounded-full pointer-events-none" />

            {/* Navigation HUD */}
            <div className="absolute top-6 right-6 md:top-10 md:right-10 z-[100]">
                <Link href="/dashboard">
                    <motion.div
                        whileHover={{ scale: 1.05, x: -5 }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-3 bg-[#0f172a]/80 backdrop-blur-2xl border border-white/10 px-5 py-2.5 rounded-2xl shadow-2xl group cursor-pointer hover:border-blue-500/30 transition-all"
                    >
                        <div className="flex flex-col items-end leading-none">
                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">Sector_7G</span>
                            <span className="text-[11px] font-black text-slate-300 uppercase tracking-widest group-hover:text-blue-400 transition-colors">Command Center</span>
                        </div>
                        <div className="p-2 bg-blue-500/10 rounded-xl border border-blue-500/20 group-hover:bg-blue-500/20 transition-all">
                            <Activity className="w-4 h-4 text-blue-400 transition-transform group-hover:rotate-12" />
                        </div>
                    </motion.div>
                </Link>
            </div>

            <motion.div variants={cv} initial="hidden" animate="show" className="max-w-7xl mx-auto relative z-10 flex flex-col gap-5">

                {/* ═════ HERO CARD ═════ */}
                <motion.div
                    variants={v}
                    onMouseMove={handleMouseMove}
                    onMouseLeave={handleMouseLeave}
                    className={cn("bg-[#0f172a]/60 backdrop-blur-3xl border border-white/10 rounded-3xl p-6 md:p-10 relative overflow-hidden group shadow-2xl transition-all duration-500", privacyStyle.glow)}
                    style={{ perspective: 1000, rotateX, rotateY }}
                >
                    {/* Industrial Texture Layer */}
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] pointer-events-none" />

                    <div className="flex flex-col lg:flex-row gap-12 items-center relative z-10">
                        {/* Identity Portal */}
                        <div className="flex items-center gap-8 flex-1 min-w-0">
                            <div className="relative w-44 h-44 shrink-0 overflow-visible">
                                <DigitalSoul
                                    seed={identity?.name || 'Anonymous'}
                                    color={privacyStyle.gradient[0]}
                                    avatar={identity?.avatar}
                                    isImgError={imgError}
                                />
                                <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#020617] rounded-2xl flex items-center justify-center border border-white/20 shadow-2xl z-20 hover:rotate-12 transition-transform">
                                    <ShieldCheck className="w-6 h-6 text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                                </div>
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex flex-col gap-2 mb-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-lg">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em] leading-none">Identity Fully Decoded</span>
                                        </div>
                                        <div className="flex items-center gap-1 opacity-60">
                                            {identity?.connectedPlatforms?.includes("google") && <Youtube className="w-4 h-4 text-red-500" />}
                                            {identity?.connectedPlatforms?.includes("instagram") && <Instagram className="w-4 h-4 text-pink-500" />}
                                            {identity?.connectedPlatforms?.includes("twitter") && <Twitter className="w-4 h-4 text-sky-400" />}
                                        </div>
                                    </div>
                                    <h1 className="text-5xl md:text-6xl font-black text-white tracking-tighter truncate leading-[0.85] pb-2 drop-shadow-2xl">
                                        {identity?.name}
                                    </h1>
                                    <div className="flex items-center gap-3 text-slate-500 font-mono text-[11px] uppercase tracking-[0.2em] opacity-80">
                                        <Mail className="w-3.5 h-3.5" />
                                        {identity?.email ? (
                                            <span className="hover:text-white transition-colors cursor-default">{identity.email}</span>
                                        ) : (
                                            <span className="animate-pulse">Awaiting_Encryption_Key...</span>
                                        )}
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 flex-wrap">
                                    <button onClick={handleCopy} className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-4 py-2 hover:bg-white/10 transition-all group overflow-hidden relative active:scale-95">
                                        <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors" />
                                        <div className="flex flex-col items-start leading-none gap-1">
                                            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">Digital Fingerprint</span>
                                            <span className="text-[12px] font-mono font-black text-slate-300 relative z-10 group-hover:text-sky-400 transition-colors">
                                                ID-{identity?.email ? btoa(identity.email).slice(0, 8).toUpperCase() : 'NULL_PTR'}
                                            </span>
                                        </div>
                                        {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500 relative z-10" /> : <Copy className="w-4 h-4 text-slate-600 group-hover:text-slate-400 relative z-10 transition-colors" />}
                                    </button>

                                    <div className="flex flex-col items-start bg-[#020617]/40 border border-white/5 px-4 py-2 rounded-xl">
                                        <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest leading-none mb-1">Authenticated Nodes</span>
                                        <div className="flex items-center gap-2">
                                            <div className="flex -space-x-1">
                                                {identity?.connectedPlatforms?.map((p: string, i: number) => (
                                                    <div key={i} className="w-5 h-5 rounded-full bg-[#020617] border border-white/10 flex items-center justify-center p-1">
                                                        {p === "google" ? <Youtube className="w-full h-full text-red-500" /> : p === "instagram" ? <Instagram className="w-full h-full text-pink-500" /> : <Twitter className="w-full h-full text-sky-400" />}
                                                    </div>
                                                ))}
                                            </div>
                                            <span className="text-[12px] font-black text-blue-400 uppercase tracking-tighter">
                                                {identity?.connectedPlatforms?.length} Platforms Active
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Elite Score Module */}
                        <div className="flex flex-col items-center gap-4 shrink-0 p-8 bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 rounded-[3rem] relative group/score hover:border-white/10 transition-colors">
                            <div className="relative w-32 h-32 flex items-center justify-center filter drop-shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                                <ReactECharts option={scoreDonut(globalPrivacyScore, privacyStyle.gradient)} style={{ height: '100%', width: '100%', position: 'absolute' }} />
                                <div className="flex flex-col items-center z-10 select-none">
                                    <span className={cn("text-5xl font-black font-mono tracking-tighter text-glow", privacyStyle.text)}>{globalPrivacyScore}</span>
                                    <span className="text-[10px] font-black text-slate-500 tracking-[0.3em] mt-[-8px]">SIG_LVL</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-center relative z-10">
                                <div className={cn("text-[14px] font-black uppercase tracking-[0.4em] leading-none mb-1", privacyStyle.text)}>{privacyStyle.label}</div>
                                <div className="text-[9px] text-slate-600 uppercase tracking-widest font-black flex items-center gap-1.5">
                                    <Lock className="w-2.5 h-2.5" /> Privacy Integrity Index
                                </div>
                            </div>
                            {/* Score Scanline */}
                            <motion.div
                                className="absolute bottom-4 left-4 right-4 h-0.5 bg-white/5 overflow-hidden"
                                animate={{ opacity: [0.2, 0.5, 0.2] }}
                                transition={{ duration: 2, repeat: Infinity }}
                            >
                                <motion.div
                                    className="h-full bg-blue-400 shadow-[0_0_10px_#60a5fa]"
                                    animate={{ left: ['-100%', '200%'] }}
                                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                    style={{ position: 'absolute', width: '50%' }}
                                />
                            </motion.div>
                        </div>
                    </div>
                </motion.div>

                {/* ═════ UNIFIED METRICS ═════ */}
                <motion.div variants={v} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <MetricCard label="Total Reach" value={formatNumber(totalEngagement)} sub="Engagement units" icon={<Share2 className="w-5 h-5 text-purple-400" />} colors={["#a78bfa", "#f472b6"]} progress={Math.min(100, (totalEngagement / 1000) * 100)} />
                    <MetricCard label="Activity Index" value={activityIntensity} sub="Cross-platform frequency" icon={<Zap className="w-5 h-5 text-amber-400" />} colors={["#fbbf24", "#f97316"]} progress={activityIntensity} />
                    <MetricCard label="Interest Breath" value={interestDiversity} sub="Behavioral clusters" icon={<Layers className="w-5 h-5 text-emerald-400" />} colors={["#34d399", "#06b6d4"]} progress={interestDiversity} />
                    <MetricCard label="Public Surface" value={publicVisibility} sub="Identity exposure" icon={<MousePointer2 className="w-5 h-5 text-sky-400" />} colors={["#38bdf8", "#818cf8"]} progress={publicVisibility} />
                </motion.div>

                {/* ═════ TAB NAVIGATION ═════ */}
                <motion.div variants={v} className="flex items-center gap-1 bg-[#0f172a]/50 p-1 rounded-2xl border border-white/5 w-max">
                    <TabButton active={activeTab === "insights"} onClick={() => setActiveTab("insights")} icon={<Sparkles className="w-4 h-4" />} label="Findings" />
                    <TabButton active={activeTab === "interests"} onClick={() => setActiveTab("interests")} icon={<Hash className="w-4 h-4" />} label="Interests" />
                    <TabButton active={activeTab === "activity"} onClick={() => setActiveTab("activity")} icon={<Activity className="w-4 h-4" />} label="Heatmap" />
                    <TabButton active={activeTab === "footprint"} onClick={() => setActiveTab("footprint")} icon={<Globe className="w-4 h-4" />} label="Footprint" />
                </motion.div>

                {/* ═════ MAIN CONTENT AREA ═════ */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Insights & Lists (2/3) */}
                    <div className="lg:col-span-2 flex flex-col gap-6">
                        <AnimatePresence mode="wait">
                            {activeTab === "insights" && (
                                <motion.div key="insights" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="flex flex-col gap-3">
                                    {insights.length > 0 ? insights.map((insight: any, i: number) => {
                                        const s = getInsightStyle(insight.type);
                                        const open = expandedInsight === i;
                                        return (
                                            <div key={i} className={cn("bg-[#0f172a]/40 border rounded-2xl overflow-hidden transition-all", s.border, open ? "ring-1 ring-white/5" : "hover:bg-[#0f172a]/70")}>
                                                <div className="flex items-center gap-4 px-5 py-4 cursor-pointer" onClick={() => setExpandedInsight(open ? null : i)}>
                                                    <div className={cn("p-2 rounded-xl", s.bg)}><s.icon className={cn("w-4 h-4", s.color)} /></div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-0.5">
                                                            <span className="text-xs font-black uppercase text-slate-500 tracking-widest">{insight.platform}</span>
                                                            <div className="w-1 h-1 rounded-full bg-slate-700" />
                                                            <span className="text-[13px] font-bold text-white truncate">{insight.title}</span>
                                                        </div>
                                                    </div>
                                                    <ChevronDown className={cn("w-4 h-4 text-slate-600 transition-transform", open && "rotate-180")} />
                                                </div>
                                                {open && <div className="px-5 pb-4 pl-16 text-xs text-slate-400 leading-relaxed">{insight.description}</div>}
                                            </div>
                                        );
                                    }) : (
                                        <div className="text-center py-20 bg-[#0f172a]/20 border border-dashed border-white/5 rounded-3xl">
                                            <ShieldCheck className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                                            <p className="text-slate-500 text-sm font-medium">No behavioral risks detected across linked platforms.</p>
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {activeTab === "interests" && (
                                <motion.div key="interests" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Unified Interests */}
                                    <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6">
                                        <h3 className="text-xs font-black text-sky-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                            <Hash className="w-4 h-4" /> Global Interest Clusters
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {interests?.unifiedTags?.map((tag: string, i: number) => (
                                                <div key={i} className="px-3 py-1.5 bg-white/[0.03] border border-white/5 rounded-xl text-[11px] font-bold text-slate-300 hover:text-sky-400 hover:border-sky-500/30 transition-all cursor-default">
                                                    #{tag.replace('#', '')}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    {/* Platform Distribution */}
                                    <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                                        <h3 className="text-xs font-black text-purple-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                            <CircleDot className="w-4 h-4" /> Participation Balance
                                        </h3>
                                        <div className="flex items-center gap-8">
                                            <div className="w-32 h-32 shrink-0"><ReactECharts option={distributionOption} style={{ height: '100%', width: '100%' }} /></div>
                                            <div className="flex-1 space-y-3">
                                                {interests?.platformDistribution?.map((p: any, i: number) => (
                                                    <div key={i} className="space-y-1">
                                                        <div className="flex justify-between items-end">
                                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{p.platform}</span>
                                                            <span className="text-xs font-mono font-black text-white">{p.percentage}%</span>
                                                        </div>
                                                        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                                            <div className="h-full rounded-full" style={{ width: `${p.percentage}%`, backgroundColor: p.platform === "YouTube" ? "#ef4444" : p.platform === "Instagram" ? "#f472b6" : "#38bdf8" }} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === "activity" && (
                                <motion.div key="activity" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-6">
                                    {/* Behavioral Archetypes Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                        {temporal?.behavioralArchetypes?.map((a: any, i: number) => (
                                            <div key={i} className="bg-gradient-to-br from-blue-500/5 to-purple-500/5 border border-white/5 rounded-3xl p-5 hover:border-white/10 transition-all group">
                                                <div className="flex items-center justify-between mb-4">
                                                    <div className="p-2 bg-white/5 rounded-xl group-hover:scale-110 transition-transform text-blue-400">
                                                        {a.id === "night_owl" ? <Clock className="w-5 h-5" /> : a.id === "early_bird" ? <Zap className="w-5 h-5" /> : <Activity className="w-5 h-5" />}
                                                    </div>
                                                    <span className="text-[10px] font-black text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">{a.strength}% Match</span>
                                                </div>
                                                <h4 className="text-white font-black text-[13px] uppercase tracking-wider mb-1">{a.label}</h4>
                                                <p className="text-[10px] text-slate-500 leading-relaxed">{a.description}</p>
                                            </div>
                                        ))}
                                        {(!temporal?.behavioralArchetypes || temporal.behavioralArchetypes.length === 0) && (
                                            <div className="col-span-full py-10 bg-white/[0.02] border border-dashed border-white/5 rounded-3xl text-center text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                                                Collecting more behavioral signals to define archetypes...
                                            </div>
                                        )}
                                    </div>

                                    {/* Activity Map & Highlights Grid */}
                                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                                        {/* Main Heatmap & Composition Stack */}
                                        <div className="xl:col-span-2 flex flex-col gap-6">
                                            {/* Usage Density Map */}
                                            <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6">
                                                <h3 className="text-xs font-black text-amber-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-2">
                                                    <Clock className="w-4 h-4" /> Usage Density Map
                                                </h3>
                                                <div className="h-64"><ReactECharts option={heatmapOption} style={{ height: '100%', width: '100%' }} /></div>
                                                <div className="mt-4 flex items-center justify-between text-[10px] font-bold text-slate-600 uppercase tracking-widest px-1">
                                                    <span>Sun</span><span>Sat</span>
                                                </div>
                                            </div>

                                            {/* Silk Rhythm Horizon Chart */}
                                            <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6">
                                                <h3 className="text-xs font-black text-sky-400 uppercase tracking-[0.2em] mb-4 flex items-center justify-between">
                                                    <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> Your Daily Lifestyle Pulse</span>
                                                    <span className="text-[10px] text-slate-500 normal-case font-bold italic">Normalized Activity Energy</span>
                                                </h3>

                                                {/* Life Stage Indicators */}
                                                <div className="grid grid-cols-4 gap-2 mb-6">
                                                    {[
                                                        { label: "Quiet Night", time: "00-06h", icon: Moon, color: "text-indigo-400" },
                                                        { label: "Morning Rise", time: "06-12h", icon: Sunrise, color: "text-amber-400" },
                                                        { label: "Deep Focus", time: "12-18h", icon: Zap, color: "text-sky-400" },
                                                        { label: "Evening Flow", time: "18-00h", icon: Sunset, color: "text-rose-400" }
                                                    ].map((stage, idx) => (
                                                        <div key={idx} className="p-3 bg-white/[0.02] border border-white/5 rounded-2xl text-center group hover:bg-white/[0.04] transition-all">
                                                            <stage.icon className={cn("w-4 h-4 mx-auto mb-2 opacity-50 group-hover:opacity-100 transition-opacity", stage.color)} />
                                                            <div className="text-[9px] font-black text-white uppercase tracking-tighter">{stage.label}</div>
                                                            <div className="text-[7px] font-bold text-slate-500 uppercase">{stage.time}</div>
                                                        </div>
                                                    ))}
                                                </div>

                                                <div className="h-64 -mx-2">
                                                    <ReactECharts option={silkRhythmOption} style={{ height: '100%', width: '100%' }} />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Highlights Side Card */}
                                        <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6 flex flex-col gap-6">
                                            <h3 className="text-xs font-black text-sky-400 uppercase tracking-widest">Behavioral Forensics</h3>

                                            <div className="space-y-6">
                                                {/* Peak Hour */}
                                                <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl group hover:border-sky-500/20 transition-all">
                                                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                        <Clock className="w-3 h-3" /> Prime Engagement Window
                                                    </div>
                                                    <div className="text-2xl font-black text-white">{temporal?.peakHour}:00 <span className="text-xs text-sky-400 font-mono">PEAK</span></div>
                                                    <p className="text-[10px] text-slate-500 mt-2 italic">You are historically most active across digital nodes at this time.</p>
                                                </div>

                                                {/* Engagement Window Predictor */}
                                                <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl group hover:border-amber-500/20 transition-all">
                                                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                        <Zap className="w-3 h-3 text-amber-400" /> Upcoming Activity Surge
                                                    </div>
                                                    <div className="text-xl font-black text-white">Tomorrow ~{temporal?.peakHour}:00</div>
                                                    <p className="text-[10px] text-slate-500 mt-2 italic">Based on your rhythm, we expect your next peak digital phase around {temporal?.peakHour}:00.</p>
                                                </div>

                                                {/* Digital Breath */}
                                                <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl relative overflow-hidden group hover:border-emerald-500/20 transition-all">
                                                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-20 transition-opacity">
                                                        <Sparkles className="w-16 h-16 text-emerald-400" />
                                                    </div>
                                                    <div className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Your Longest Digital Detox</div>
                                                    <div className="text-2xl font-black text-emerald-400">{temporal?.digitalBreath?.gapHours}h <span className="text-xs text-slate-500 font-mono">SILENCE</span></div>
                                                    <p className="text-[10px] text-slate-500 mt-2 italic">Your deepest digital disconnection occurred on <span className="text-white font-bold">{temporal?.digitalBreath?.day}</span>.</p>
                                                </div>

                                                <div className="pt-4 border-t border-white/5">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Behavioral Sync: Calibrated</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {activeTab === "footprint" && (
                                <motion.div key="footprint" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="flex flex-col gap-8">
                                    {/* OSINT Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {/* Discovered Profiles */}
                                        <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6">
                                            <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-6">Discovered Public Profiles</h3>
                                            <div className="space-y-3">
                                                {osint?.publicProfiles?.map((p: any, i: number) => (
                                                    <div key={i} className="flex items-center justify-between p-3 bg-white/[0.03] border border-white/5 rounded-2xl hover:bg-white/[0.05] transition-all">
                                                        <div className="flex items-center gap-3">
                                                            <div className="p-2 bg-blue-500/10 rounded-lg"><Globe className="w-3 h-3 text-blue-400" /></div>
                                                            <div>
                                                                <div className="text-[10px] font-black text-white">{p.platform}</div>
                                                                <div className="text-[9px] font-mono text-slate-500">{p.username}</div>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <div className="text-[10px] font-black text-emerald-400">{p.confidence}% CONF</div>
                                                            <a href={p.url} target="_blank" className="text-[9px] text-sky-400/70 hover:text-sky-400 underline transition-colors">View Source</a>
                                                        </div>
                                                    </div>
                                                ))}
                                                {!osint?.publicProfiles?.length && <p className="text-slate-600 text-[10px] font-bold py-4 text-center">No additional public profiles discovered.</p>}
                                            </div>
                                        </div>

                                        {/* Data Breaches */}
                                        <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6">
                                            <h3 className="text-xs font-black text-rose-400 uppercase tracking-widest mb-6">Breach Appearances</h3>
                                            <div className="space-y-3">
                                                {osint?.breachRecords?.map((b: any, i: number) => (
                                                    <div key={i} className="p-3 bg-rose-500/[0.03] border border-rose-500/10 rounded-2xl group hover:border-rose-500/30 transition-all">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="text-[10px] font-black text-white uppercase">{b.name}</div>
                                                            <span className={cn("text-[8px] font-black px-1.5 py-0.5 rounded uppercase",
                                                                b.severity === 'critical' ? "bg-rose-500/20 text-rose-400" : "bg-orange-500/20 text-orange-400")}>
                                                                {b.severity}
                                                            </span>
                                                        </div>
                                                        <div className="text-[9px] text-slate-500 leading-relaxed mb-2">{b.description}</div>
                                                        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/5">
                                                            {b.exposedData?.map((d: any, j: number) => (
                                                                <span key={j} className="text-[7px] font-black bg-white/5 text-slate-400 px-1.5 py-0.5 rounded uppercase">{d}</span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))}
                                                {!osint?.breachRecords?.length && <p className="text-slate-600 text-[10px] font-bold py-4 text-center">Identity clean. No indexed breaches found.</p>}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Mentions & Historical Trace */}
                                    <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6">
                                        <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest mb-6 flex items-center justify-between">
                                            Public Indexed Mentions
                                            {osint?.archive && (
                                                <span className="text-[9px] text-slate-500 normal-case font-bold">
                                                    Archive Snapshot: {osint.archive.snapshotCount} records since {osint.archive.firstSeen}
                                                </span>
                                            )}
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {osint?.mentions?.map((m: any, i: number) => (
                                                <div key={i} className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-all flex flex-col gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-blue-500/10 text-blue-400 rounded-full">{m.type}</span>
                                                        <span className="text-[10px] font-bold text-white truncate">{m.title}</span>
                                                    </div>
                                                    <p className="text-[9px] text-slate-500 leading-relaxed line-clamp-2">{m.snippet}</p>
                                                    <a href={m.url} target="_blank" className="text-[9px] text-sky-500 hover:text-sky-400 mt-auto flex items-center gap-1">
                                                        <Globe className="w-2.5 h-2.5" /> Source URL
                                                    </a>
                                                </div>
                                            ))}
                                            {!osint?.mentions?.length && <p className="col-span-2 text-slate-600 text-[10px] font-bold py-4 text-center">Zero public indexed mentions detected for these identifiers.</p>}
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Intelligence Summary Side (1/3) */}
                    <div className="flex flex-col gap-6">
                        {/* Summary Metrics */}
                        <div className="bg-[#0f172a]/40 border border-white/10 rounded-3xl p-6 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-3"><BarChart3 className="w-12 h-12 text-white/[0.03] group-hover:text-blue-500/[0.05] transition-colors" /></div>
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-6">Aggregate Footprint</h3>
                            <div className="space-y-5">
                                <SummaryItem label="Global Engagement" value={formatNumber(totalEngagement)} icon={<Share2 className="w-3.5 h-3.5" />} color="text-purple-400" />
                                <SummaryItem label="Behavioral Depth" value={`${activityIntensity}%`} icon={<Zap className="w-3.5 h-3.5" />} color="text-amber-400" />
                                <SummaryItem label="Public Presence" value={`${publicVisibility}%`} icon={<Eye className="w-3.5 h-3.5" />} color="text-sky-400" />
                                <SummaryItem label="Data Exposure" value={osint?.exposureRiskScore ? `${osint.exposureRiskScore}%` : "0%"} icon={<ShieldAlert className="w-3.5 h-3.5" />} color="text-rose-400" />
                                <SummaryItem label="Interest Breadth" value={interests?.unifiedTags?.length || 0} icon={<Hash className="w-3.5 h-3.5" />} color="text-emerald-400" />
                            </div>
                        </div>

                        {/* Connected Platform Status */}
                        <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-6">
                            <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Signal Sources</h3>
                            <div className="space-y-3">
                                <PlatformStatus name="YouTube" status={platforms.google ? "Linked" : "Disconnected"} icon={<Youtube size={16} />} color="text-red-500" />
                                <PlatformStatus name="Instagram" status={platforms.instagram ? "Linked" : "Disconnected"} icon={<Instagram size={16} />} color="text-pink-500" />
                                <PlatformStatus name="Twitter" status={platforms.twitter ? "Linked" : "Disconnected"} icon={<Twitter size={16} />} color="text-sky-400" />
                                <PlatformStatus name="OSINT" status={platforms.osint ? "Active" : "Scanning..."} icon={<Globe size={16} />} color="text-blue-400" />
                            </div>
                        </div>

                        {/* Privacy Transparency Card */}
                        <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-3xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-blue-500/20 rounded-xl"><Lock className="w-4 h-4 text-blue-400" /></div>
                                <h3 className="text-xs font-black text-white uppercase tracking-widest">Privacy Protocol</h3>
                            </div>
                            <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                                This report synthesizes public and authorized metadata. We utilize zero-storage processing for private signals. Only behavioral trends are persisted for your profile.
                            </p>
                            <div className="pt-4 border-t border-white/5">
                                <div className="flex items-center justify-between text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                                    <span>Scan Integrity</span>
                                    <span className="text-emerald-400 flex items-center gap-1"><div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" /> Verified</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Timestamp */}
                <div className="mt-5 flex justify-center">
                    <div className="px-4 py-2 bg-white/[0.02] border border-white/5 rounded-full flex items-center gap-2">
                        <Fingerprint className="w-3 h-3 text-slate-600" />
                        <span className="text-[9px] font-mono text-slate-600 tracking-tighter uppercase">Intelligence Snapshot ID: {Math.random().toString(36).substring(7).toUpperCase()} — Captured {scannedAt}</span>
                    </div>
                </div>

            </motion.div >
        </div >
    );
};

// ── Shared UI Components ──

const MetricCard = ({ label, value, sub, icon, colors, progress }: any) => (
    <div className="bg-[#0f172a]/40 border border-white/5 rounded-3xl p-5 hover:border-white/10 transition-all group relative overflow-hidden">
        <div className="absolute top-0 right-0 p-3 opacity-0 group-hover:opacity-10 transition-opacity">
            {React.cloneElement(icon, { size: 48 })}
        </div>
        <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-white/5 rounded-xl group-hover:scale-110 transition-transform">{icon}</div>
            <div className="flex-1 min-w-0">
                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{label}</div>
            </div>
        </div>
        <div className="text-2xl font-black text-white mb-1">{value}</div>
        <div className="text-[9px] text-slate-500 font-bold uppercase tracking-widest mb-4">{sub}</div>
        <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, delay: 0.5 }} className="h-full rounded-full" style={{ background: `linear-gradient(to right, ${colors[0]}, ${colors[1]})` }} />
        </div>
    </div>
);

const TabButton = ({ active, onClick, icon, label }: any) => (
    <button onClick={onClick} className={cn(
        "flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all duration-200",
        active
            ? "bg-blue-500/25 text-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.35)] ring-1 ring-blue-500/50"
            : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
    )}>
        {icon} {label}
    </button>
);

const SummaryItem = ({ label, value, icon, color }: any) => (
    <div className="flex items-center justify-between group">
        <div className="flex items-center gap-3">
            <div className={cn("p-1.5 rounded-lg bg-white/5 text-slate-400 group-hover:scale-110 transition-transform", color)}>{icon}</div>
            <span className="text-xs font-medium text-slate-400">{label}</span>
        </div>
        <span className="text-xs font-black font-mono text-white">{value}</span>
    </div>
);

const PlatformStatus = ({ name, status, icon, color }: any) => {
    const isActive = ["Linked", "Active", "Scanning..."].includes(status);
    return (
        <div className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-all">
            <div className="flex items-center gap-3 text-slate-200 uppercase font-black tracking-widest text-[10px]">
                <span className={color}>{icon}</span> {name}
            </div>
            <span className={cn(
                "text-[8px] font-black uppercase px-2 py-0.5 rounded-full border",
                isActive
                    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                    : "text-slate-600 bg-white/5 border-white/10"
            )}>
                {status}
            </span>
        </div>
    );
};

const formatNumber = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
};
