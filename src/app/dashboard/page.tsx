import { protectRoute } from "@/lib/utils/routeProtection";
import { PrivacyScoreCard } from "@/components/dashboard/PrivacyScoreCard";
import { ScoreBreakdown } from "@/components/dashboard/ScoreBreakdown";
import { ScoreTrendChart } from "@/components/dashboard/ScoreTrendChart";
import { RecalculateButton } from "@/components/dashboard/RecalculateButton";
import { AlertsPanel } from "@/components/dashboard/AlertsPanel";
import { AppRiskTable } from "@/components/dashboard/AppRiskTable";
import Link from "next/link";
import { User, Fingerprint } from "lucide-react";

export default async function DashboardPage() {
    const user = await protectRoute();

    return (
        <div className="relative min-h-screen pb-32 overflow-hidden">
            {/* Massive Animated Ambient Background */}
            <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/20 blur-[150px] rounded-full mix-blend-screen animate-blob" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-900/20 blur-[150px] rounded-full mix-blend-screen animate-blob animation-delay-2000" />
                <div className="absolute top-[40%] left-[20%] w-[40%] h-[40%] bg-emerald-900/10 blur-[150px] rounded-full mix-blend-screen animate-blob animation-delay-4000" />
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.01)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.01)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_80%_80%_at_50%_50%,#000_20%,transparent_100%)] opacity-30" />
            </div>

            <div className="relative z-10 space-y-8">
                {/* Cinematic Cyberpunk Hero */}
                <div className="relative pt-10 pb-12 px-10 mb-8 border-[0.5px] border-white/10 rounded-[3rem] overflow-hidden bg-[#020617]/50 backdrop-blur-3xl shadow-[0_0_80px_rgba(0,0,0,0.8)] group transition-all duration-700 hover:border-white/20 hover:shadow-[0_0_100px_rgba(59,130,246,0.2)]">
                    {/* Hero Background Animations */}
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] [mask-image:radial-gradient(ellipse_80%_100%_at_50%_50%,#000_20%,transparent_100%)] opacity-30" />
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/30 via-transparent to-purple-900/30 opacity-50 group-hover:opacity-100 transition-opacity duration-1000" />
                        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full mix-blend-screen group-hover:bg-blue-400/20 transition-colors duration-1000" />

                        {/* Glowing Bottom Accent */}
                        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-400/50 to-transparent shadow-[0_0_20px_rgba(96,165,250,0.8)]" />
                    </div>

                    <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8">
                        <div className="space-y-8">
                            {/* Top HUD bar */}
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/10 backdrop-blur-md border border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.2)] rounded-full group-hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] transition-all">
                                    <div className="relative flex items-center justify-center">
                                        <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping absolute opacity-80" />
                                        <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full shadow-[0_0_15px_rgba(52,211,153,1)] relative z-10" />
                                    </div>
                                    <span className="text-[9px] font-black text-emerald-400 uppercase tracking-[0.4em]">Neural Link Secure</span>
                                </div>
                                <div className="h-4 w-px bg-white/10" />
                                <div className="flex items-center gap-3 px-4 py-1.5 bg-[#020617]/40 border border-white/5 rounded-full backdrop-blur-md shadow-inner">
                                    <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.4em]">SYS_ID:</span>
                                    <span className="text-[10px] font-mono font-bold text-slate-300 uppercase tracking-[0.2em] bg-white/5 px-2 py-0.5 rounded-sm">
                                        {(user?.id || "N/A").split('-').shift()?.toUpperCase()}
                                    </span>
                                </div>
                            </div>

                            {/* Huge Title with Deep Gradient & 3D Effect */}
                            <div className="relative pl-6">
                                <h1 className="text-5xl lg:text-[5.5rem] font-black uppercase tracking-tighter text-transparent bg-clip-text leading-[0.85] drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] flex flex-col"
                                    style={{ backgroundImage: 'linear-gradient(to bottom, #ffffff, #94a3b8)' }}>
                                    Global
                                    <span className="bg-clip-text bg-gradient-to-br from-blue-400 via-sky-300 to-indigo-500 drop-shadow-[0_0_50px_rgba(56,189,248,0.3)] mt-2">
                                        Overview
                                    </span>
                                </h1>
                                {/* Tech Accents next to title */}
                                <div className="absolute left-0 top-2 bottom-2 w-1.5 bg-gradient-to-b from-blue-400 via-sky-500/50 to-transparent shadow-[0_0_20px_rgba(56,189,248,0.8)] rounded-full" />
                                <div className="absolute -left-8 top-12 -rotate-90 origin-left text-[8px] font-black text-slate-500 uppercase tracking-[0.8em] whitespace-nowrap opacity-50 group-hover:opacity-100 transition-opacity duration-700">
                                    SECTOR 7G /// DOMAIN CONTROL
                                </div>
                            </div>
                        </div>

                        {/* Right Side Actions / Stats */}
                        <div className="flex flex-col items-end justify-end gap-6 pb-2">
                            <div className="flex items-center gap-4 bg-[#020617]/60 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] group-hover:border-white/20 transition-all">
                                <div className="flex flex-col items-end pr-4 border-r border-white/5">
                                    <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.5em] mb-1.5">Network Status</span>
                                    <span className="text-[11px] font-mono text-emerald-400 font-bold tracking-widest flex items-center gap-2">
                                        Active <div className="w-1.5 h-1.5 bg-emerald-500 rounded-sm shadow-[0_0_10px_rgba(16,185,129,0.8)]" />
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 pl-2">
                                    <Link href="/digital-profile">
                                        <button className="flex items-center gap-2.5 px-4 py-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 rounded-xl transition-all group/nav active:scale-95">
                                            <Fingerprint className="w-4 h-4 text-blue-400 group-hover:rotate-12 transition-transform" />
                                            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Identity Signature</span>
                                        </button>
                                    </Link>
                                    <RecalculateButton />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Cinematic Neural HUD Grid */}
                <div className="flex flex-col xl:flex-row items-stretch gap-6 px-4 h-auto xl:h-[680px]">

                    {/* Left Wing: Alerts Feed */}
                    <div className="xl:w-[25%] flex flex-col">
                        <div className="flex-1 bg-[#020617]/40 backdrop-blur-3xl border-[0.5px] border-white/10 rounded-[2rem] overflow-hidden flex flex-col relative group shadow-[0_0_50px_rgba(0,0,0,0.5)] hover:border-white/20 hover:shadow-[0_0_50px_rgba(59,130,246,0.1)] transition-all duration-700 h-full">
                            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 z-0 pointer-events-none" />
                            <div className="absolute inset-0 bg-white/[0.01] pointer-events-none" />
                            <div className="p-6 relative z-10 flex-1 flex flex-col h-full">
                                <div className="mb-4 flex items-center justify-between border-b border-white/5 pb-4 shrink-0">
                                    <div className="text-[9px] font-black text-blue-500 uppercase tracking-[0.4em] flex items-center gap-3">
                                        <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping shadow-[0_0_10px_rgba(59,130,246,1)]" />
                                        Live Feed
                                    </div>
                                    <div className="px-2 py-0.5 rounded-sm bg-blue-500/10 border border-blue-500/20 text-[7px] text-blue-400 font-mono tracking-widest uppercase">Streaming</div>
                                </div>
                                <div className="flex-1 overflow-hidden relative -mx-2 px-2">
                                    <AlertsPanel />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Central Core: Score & Trends */}
                    <div className="xl:w-[50%] flex flex-col gap-6">
                        {/* The Reactor Core (Score) */}
                        <div className="relative bg-[#020617]/40 backdrop-blur-3xl border-[0.5px] border-white/10 rounded-[3rem] p-8 flex flex-col items-center justify-center h-[350px] shrink-0 shadow-[0_0_80px_rgba(0,0,0,0.6)] overflow-hidden group hover:border-white/20 transition-all duration-700">
                            <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-blue-500/5 to-transparent pointer-events-none" />
                            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-500/10 via-[#020617]/0 to-[#020617]/0 opacity-50 group-hover:opacity-100 transition-opacity duration-1000" />
                            <PrivacyScoreCard />
                        </div>

                        {/* Trend Chart Below Core */}
                        <div className="flex-1 bg-[#020617]/40 backdrop-blur-3xl border-[0.5px] border-white/10 rounded-[2rem] p-6 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden flex flex-col hover:border-white/20 transition-all duration-700">
                            <div className="absolute inset-0 bg-white/[0.01] pointer-events-none" />
                            <div className="flex-1 relative z-10 w-full h-full">
                                <ScoreTrendChart />
                            </div>
                        </div>
                    </div>

                    {/* Right Wing: Vector Breakdown */}
                    <div className="xl:w-[25%] flex flex-col">
                        <div className="flex-1 bg-[#020617]/40 backdrop-blur-3xl border-[0.5px] border-white/10 rounded-[2rem] p-6 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden group h-full hover:border-white/20 transition-all duration-700 hover:shadow-[0_0_50px_rgba(168,85,247,0.1)] flex flex-col">
                            <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-1000 z-0 pointer-events-none" />
                            <div className="absolute inset-0 bg-white/[0.01] pointer-events-none" />
                            <div className="relative z-10 h-full flex flex-col">
                                <div className="mb-6 border-b border-white/5 pb-4 shrink-0">
                                    <div className="text-[9px] font-black text-purple-500 uppercase tracking-[0.4em] mb-1.5 flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 bg-purple-500 rounded-sm shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
                                        Matrix Decode
                                    </div>
                                    <h4 className="text-white font-bold tracking-widest uppercase text-sm">Intelligence Vectors</h4>
                                </div>
                                <div className="flex-1 relative min-h-0">
                                    <ScoreBreakdown />
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Bottom Canvas: Intelligence Matrix */}
                <div className="mt-8 relative group px-4">
                    <div className="absolute inset-0 bg-blue-500/[0.02] rounded-[3rem] blur-[100px] opacity-0 group-hover:opacity-100 transition-opacity duration-1000 pointer-events-none" />
                    <div className="relative bg-[#020617]/40 backdrop-blur-3xl border-[0.5px] border-white/10 rounded-[3rem] p-8 lg:p-12 shadow-[0_0_80px_rgba(0,0,0,0.6)] hover:border-white/20 transition-all duration-700">
                        <div className="mb-8 border-b border-white/5 pb-6">
                            <div className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] mb-2 flex items-center gap-3">
                                <div className="w-1.5 h-1.5 bg-blue-500 rounded-sm animate-pulse shadow-[0_0_15px_rgba(59,130,246,0.8)]" />
                                Application Surface
                            </div>
                            <h2 className="text-3xl font-black text-white tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-500">Deep Asset Matrix</h2>
                        </div>
                        <AppRiskTable />
                    </div>
                </div>

            </div>
        </div>
    );
}
