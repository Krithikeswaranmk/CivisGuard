"use client";

import React from "react";
import ReactECharts from "echarts-for-react";
import { useQuery } from "@tanstack/react-query";
import { ShieldCheck, ShieldAlert, Cpu } from "lucide-react";
import { motion } from "framer-motion";

const fetchScore = async () => {
    const res = await fetch("/api/privacy-score");
    if (!res.ok) throw new Error("Failed to fetch score");
    return res.json();
};

export const PrivacyScoreCard = () => {
    const { data, isLoading } = useQuery({
        queryKey: ["privacy-score"],
        queryFn: fetchScore,
    });

    if (isLoading) {
        return (
            <div className="w-full h-full flex items-center justify-center animate-pulse">
                <div className="w-64 h-64 rounded-full border-[1px] border-white/10 border-b-white/50 animate-spin" />
            </div>
        );
    }

    if (!data || data.status === "NOT_READY") {
        return (
            <div className="flex flex-col justify-center items-center text-center gap-6 relative z-10 w-full">
                <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center border border-white/5">
                    <ShieldCheck className="w-8 h-8 text-slate-500" />
                </div>
                <div className="space-y-2">
                    <h2 className="text-2xl font-black text-white uppercase tracking-widest">System Offline</h2>
                    <p className="text-slate-500 text-[10px] uppercase font-bold tracking-[0.3em]">Run neural audit to initiate core</p>
                </div>
            </div>
        );
    }

    const score = data.totalScore ?? 0;

    // Premium HUD colors
    const getThresholdColor = (val: number) => {
        if (val >= 80) return "#10b981"; // Emerald
        if (val >= 60) return "#eab308"; // Gold
        if (val >= 40) return "#f97316"; // Orange
        return "#ef4444"; // Crimson
    };

    const color = getThresholdColor(score);
    const statusText = score >= 80 ? 'SYSTEM SECURE' : score >= 60 ? 'CAUTION ADVISED' : 'CRITICAL RISK';

    const option = {
        series: [{
            type: 'gauge',
            startAngle: 180,
            endAngle: 0,
            min: 0,
            max: 100,
            splitNumber: 10,
            itemStyle: {
                color: color,
                shadowBlur: 30,
                shadowColor: color
            },
            progress: {
                show: true,
                roundCap: true,
                width: 18
            },
            pointer: { show: false },
            axisLine: {
                roundCap: true,
                lineStyle: {
                    width: 18,
                    color: [[1, 'rgba(255,255,255,0.03)']]
                }
            },
            axisTick: { show: false },
            splitLine: { show: false },
            axisLabel: { show: false },
            title: { show: false },
            detail: { show: false } // Disabled canvas detail, using HTML overlay instead
        }]
    };

    return (
        <div className="relative w-full h-full flex flex-col items-center justify-center z-10 pt-10">
            {/* Background Glow */}
            <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-40 blur-[80px] rounded-[100%] pointer-events-none opacity-40 transition-colors duration-1000"
                style={{ backgroundColor: color }}
            />

            {/* Top Status */}
            <div className="absolute top-0 left-0 right-0 flex justify-between items-center w-full px-4">
                <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-slate-500" />
                    <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Core Alpha</span>
                </div>
                <div className="flex flex-col items-end">
                    <span className="text-[8px] font-bold text-slate-600 tracking-widest uppercase">Last Sync</span>
                    <span className="text-[10px] font-mono text-slate-400">T-0.00s</span>
                </div>
            </div>

            {/* The Gauge */}
            <div className="w-full max-w-[500px] h-[300px] -mt-10 relative">
                <ReactECharts option={option} style={{ height: '100%', width: '100%' }} />

                {/* DOM Overlay for Big Number with Rotating Tech Rings */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none -mt-16">
                    {/* Rotating Rings Container */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 opacity-60">
                        {/* Outer Ring */}
                        <svg className="absolute inset-0 w-full h-full origin-center animate-[spin_10s_linear_infinite]" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="48" fill="none" stroke={color} strokeWidth="0.5" strokeDasharray="4 6 10 4" opacity="0.6" />
                            <circle cx="50" cy="50" r="48" fill="none" stroke={color} strokeWidth="1.5" strokeDasharray="30 150" strokeLinecap="round" />
                        </svg>
                        {/* Middle Ring */}
                        <svg className="absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] origin-center animate-[spin_7s_linear_infinite_reverse]" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" className="text-white/20" strokeWidth="1" strokeDasharray="2 4" />
                            <circle cx="50" cy="50" r="48" fill="none" stroke={color} strokeWidth="2" strokeDasharray="10 120" strokeLinecap="round" opacity="0.8" />
                        </svg>
                        {/* Inner Ring */}
                        <svg className="absolute inset-4 w-[calc(100%-32px)] h-[calc(100%-32px)] origin-center animate-[spin_4s_linear_infinite]" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="48" fill="none" stroke={color} strokeWidth="0.5" strokeDasharray="10 20: 30 10" opacity="0.4" />
                            <circle cx="50" cy="50" r="48" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 200" strokeLinecap="round" opacity="0.5" />
                        </svg>
                    </div>

                    <div className="flex flex-col items-center relative z-10">
                        <div
                            className="text-[64px] font-mono font-bold tracking-[0.1em] leading-none text-transparent bg-clip-text drop-shadow-[0_0_15px_rgba(56,189,248,0.3)]"
                            style={{
                                backgroundImage: `linear-gradient(to bottom, #f8fafc, #94a3b8)`
                            }}
                        >
                            {score}
                        </div>
                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.6em] mt-3 bg-[#020617]/50 px-3 py-1 rounded-full border border-white/5 backdrop-blur-md">
                            Index Rating
                        </div>
                    </div>
                </div>

                {/* Center Subtext */}
                <div className="absolute bottom-[28%] left-1/2 -translate-x-1/2 flex flex-col items-center text-center w-full">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 1 }}
                        className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#020617]/50 border backdrop-blur-md"
                        style={{ borderColor: `${color}40`, boxShadow: `0 0 20px -5px ${color}` }}
                    >
                        {score < 60 ? (
                            <ShieldAlert className="w-3.5 h-3.5" style={{ color }} />
                        ) : (
                            <ShieldCheck className="w-3.5 h-3.5" style={{ color }} />
                        )}
                        <span
                            className="text-[9px] font-bold uppercase tracking-[0.4em]"
                            style={{ color }}
                        >
                            {statusText}
                        </span>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Tech Details */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-between px-4 pb-0 text-[8px] font-mono text-slate-600 uppercase tracking-widest opacity-50">
                <span>INTL-ENG-09</span>
                <span>SYS.OP.NOMINAL</span>
            </div>
        </div>
    );
};
