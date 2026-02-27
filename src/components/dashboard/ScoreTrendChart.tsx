"use client";

import React from "react";
import ReactECharts from "echarts-for-react";
import { useQuery } from "@tanstack/react-query";
import { Network } from "lucide-react";

const fetchHistory = async () => {
    const res = await fetch("/api/privacy-score/history");
    if (!res.ok) throw new Error("Failed to fetch history");
    return res.json();
};

export const ScoreTrendChart = () => {
    const { data: history, isLoading } = useQuery({
        queryKey: ["privacy-history"],
        queryFn: fetchHistory,
    });

    if (isLoading) {
        return <div className="h-full w-full bg-white/[0.01] animate-pulse" />;
    }

    if (!history || history.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center opacity-20 grayscale">
                <Network className="w-8 h-8 text-slate-500 mb-2" />
                <p className="text-[8px] uppercase font-black tracking-[0.4em] text-white">No Neural History</p>
            </div>
        );
    }

    const dates = history.map((h: any) => h.date);
    const scores = history.map((h: any) => h.score);

    const option = {
        grid: {
            top: 10,
            bottom: 20,
            left: 10,
            right: 10,
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: dates,
            axisLine: { show: false },
            axisTick: { show: false },
            axisLabel: {
                fontSize: 8,
                color: '#475569',
                fontFamily: 'minisystem, monospace',
                padding: [10, 0, 0, 0]
            }
        },
        yAxis: {
            type: 'value',
            min: 0,
            max: 100,
            splitLine: { show: false },
            axisLabel: { show: false }
        },
        tooltip: {
            trigger: 'axis',
            backgroundColor: 'rgba(2, 6, 23, 0.8)',
            borderColor: 'rgba(56, 189, 248, 0.2)',
            borderWidth: 1,
            padding: [10, 14],
            extraCssText: 'backdrop-filter: blur(20px); border-radius: 8px; box-shadow: 0 0 20px rgba(0,0,0,0.5);',
            textStyle: { color: '#fff', fontSize: 10, fontFamily: 'monospace' },
            formatter: (params: any) => `
                <div style="margin-bottom: 4px; color: #94a3b8; font-size: 8px; text-transform: uppercase; letter-spacing: 2px;">SYNC / ${params[0].name}</div>
                <div style="font-size: 16px; font-weight: 900; color: #38bdf8;">${params[0].value} <span style="font-size: 8px; color: #64748b;">PTS</span></div>
            `
        },
        series: [{
            data: scores,
            type: 'line',
            smooth: 0.4,
            symbol: 'circle',
            symbolSize: 4,
            showSymbol: false,
            itemStyle: { color: '#38bdf8', borderWidth: 2, borderColor: '#fff' },
            lineStyle: { width: 3, color: '#38bdf8', shadowBlur: 20, shadowColor: 'rgba(56,189,248,0.8)' },
            areaStyle: {
                color: {
                    type: 'linear',
                    x: 0, y: 0, x2: 0, y2: 1,
                    colorStops: [
                        { offset: 0, color: 'rgba(56, 189, 248, 0.3)' },
                        { offset: 0.5, color: 'rgba(56, 189, 248, 0.05)' },
                        { offset: 1, color: 'rgba(0, 0, 0, 0)' }
                    ]
                }
            }
        }]
    };

    return (
        <div className="h-full flex flex-col relative z-10 w-full group">
            <div className="flex items-center justify-between mb-4 border-b border-white/5 pb-4">
                <div className="text-[10px] font-black text-sky-400 uppercase tracking-[0.4em] flex items-center gap-3">
                    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(56,189,248,1)]" />
                    Telemetry Uplink
                </div>
                <div className="px-2 py-0.5 rounded-sm bg-sky-500/10 border border-sky-500/20 text-[7px] text-sky-400 font-mono tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    Live Sync
                </div>
            </div>
            <div className="flex-1 w-full -ml-[2%]">
                <ReactECharts option={option} style={{ height: '100%', width: '104%' }} />
            </div>
        </div>
    );
};
