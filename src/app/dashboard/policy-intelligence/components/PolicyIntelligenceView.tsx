"use client";

import React, { useState } from "react";
import {
    ScrollText,
    ShieldAlert,
    FileText,
    CheckCircle2,
    AlertTriangle,
    Info,
    ChevronRight,
    Search,
    BrainCircuit,
    Sparkles,
    Eye,
    Zap,
    History,
    FileSearch,
    Lock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export const PolicyIntelligenceView = () => {
    const [inputMode, setInputMode] = useState<"manual" | "url">("manual");
    const [url, setUrl] = useState("");
    const [policyText, setPolicyText] = useState("");
    const [docType, setDocType] = useState("Terms of Service");
    const [depth, setDepth] = useState("moderate");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [isExporting, setIsExporting] = useState(false);

    const [result, setResult] = useState<any>(null);
    const [activeResultTab, setActiveResultTab] = useState<"overview" | "data" | "rights" | "risks">("overview");

    const wordCount = policyText.trim().split(/\s+/).filter(Boolean).length;
    const charCount = policyText.length;

    // Handle Extension Redirects
    React.useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const incomingUrl = params.get('url');
        const incomingMode = params.get('mode');

        if (incomingUrl && incomingMode === 'extension') {
            setInputMode('url');
            setUrl(incomingUrl);
            // Clear URL params to prevent re-triggering on refresh
            const newUrl = window.location.pathname;
            window.history.replaceState({}, '', newUrl);

            // Small delay to ensure state is set before analysis
            const timer = setTimeout(() => {
                handleAnalyzeViaParams(incomingUrl);
            }, 1000);
            return () => clearTimeout(timer);
        }
    }, []);

const handleAnalyzeViaParams = async (targetUrl: string) => {
    setIsAnalyzing(true);
    setProgress(0);
    setError(null);

    // Progress simulation for auto-scan
    const pInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + (100 - prev) * 0.1, 95));
    }, 300);

    try {
        const response = await fetch("/api/policy/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                text: targetUrl,
                options: { docType: "Web Analyzed Agreement", depth: "moderate", mode: "url" }
            })
        });
        if (response.ok) {
            const data = await response.json();
            setResult(data);
            setProgress(100);
        } else {
            const errData = await response.json();
            setError(errData.error || "Analysis failed.");
        }
    } catch (error) {
        console.error(error);
        setError("Network error. Could not reach intelligence engine.");
    }
    finally {
        setTimeout(() => {
            clearInterval(pInterval);
            setIsAnalyzing(false);
        }, 500);
    }
};

const handleAnalyze = async () => {
    if (inputMode === 'manual' && wordCount < 100) return;
    if (inputMode === 'url' && !url.includes('.')) return;
    setIsAnalyzing(true);
    setProgress(0);
    setError(null);

    // Progress simulation
    const pInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + (100 - prev) * 0.1, 95));
    }, 300);

    try {
        const response = await fetch("/api/policy/analyze", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                text: inputMode === 'url' ? url : policyText,
                options: { docType, depth, mode: inputMode }
            })
        });

        if (response.ok) {
            const data = await response.json();
            setResult(data);
            setProgress(100);
        } else {
            const errData = await response.json();
            setError(errData.error || "Analysis failed.");
        }
    } catch (error) {
        console.error(error);
    } finally {
        setTimeout(() => {
            clearInterval(pInterval);
            setIsAnalyzing(false);
        }, 500);
    }
};

    const handleDownloadPDF = async () => {
        setIsExporting(true);
        // Simulate PDF generation and download
        await new Promise(r => setTimeout(r, 2000));
        const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/pdf' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `CivisGuard_Intelligence_${result.docType.replace(/\s+/g, '_')}.pdf`;
        link.click();
        setIsExporting(false);
    };

    const handleEmailCompliance = async () => {
        setIsExporting(true);
        // Simulate email dispatch
        await new Promise(r => setTimeout(r, 1500));
        alert("Intelligence report dispatched to legal@civisguard.secure");
        setIsExporting(false);
    };

    const getRiskStyles = (score: number) => {
    if (score <= 2) return { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", label: "Safe" };
    if (score <= 5) return { text: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20", label: "Moderate Risk" };
    if (score <= 8) return { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", label: "Elevated Risk" };
    return { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", label: "High Risk" };
};

if (result) {
    const rs = getRiskStyles(result.riskScore);
    const verdict = result.verdict || { status: 'Unknown', message: 'No verdict calculated.', actionable: 'N/A' };
    return (
        <div className="space-y-8 pb-20 animate-in fade-in slide-in-from-bottom-5 duration-700">
            {/* Result Header Hero */}
            <div className="relative p-12 border border-white/10 rounded-[3rem] bg-[#020617]/60 backdrop-blur-3xl overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-500/5 to-transparent pointer-events-none" />

                <div className="relative z-10 flex flex-col xl:flex-row gap-12 items-start xl:items-center">
                    <div className="flex-1 space-y-6">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setResult(null)} className="p-3 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-colors">
                                <ChevronRight className="w-5 h-5 text-slate-400 rotate-180" />
                            </button>
                            <div className={cn("px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-[0.3em]", rs.bg, rs.border, rs.text)}>
                                {rs.label} : {result.riskScore}/10
                            </div>
                        </div>

                        <div className="space-y-3">
                            <h1 className="text-5xl font-black text-white tracking-tighter uppercase leading-[0.9]">
                                Intelligence <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Reconstruction</span>
                            </h1>
                            <p className="text-slate-400 font-medium text-lg max-w-2xl leading-relaxed">
                                {result.overview}
                            </p>
                        </div>

                        {/* VERDICT CARD */}
                        <div className={cn("p-6 rounded-3xl border flex gap-6 items-start", rs.bg, rs.border)}>
                            <div className={cn("p-3 rounded-2xl border", rs.border)}>
                                <ShieldAlert className={cn("w-6 h-6", rs.text)} />
                            </div>
                            <div className="space-y-1">
                                <h4 className={cn("text-xs font-black uppercase tracking-widest", rs.text)}>Final Verdict: {verdict.status}</h4>
                                <p className="text-sm font-bold text-white">{verdict.message}</p>
                                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider mt-2">Action: {verdict.actionable}</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-6">
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Confidence</span>
                                <span className="text-xl font-bold text-white">{(result.confidence * 100).toFixed(0)}%</span>
                            </div>
                            <div className="w-px h-10 bg-white/10" />
                            <div className="flex flex-col">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Detected Type</span>
                                <span className="text-xl font-bold text-white">{result.docType}</span>
                            </div>
                        </div>
                    </div>

                    {/* Interactive Risk Radial */}
                    <div className="relative w-64 h-64 shrink-0 flex items-center justify-center">
                        <svg viewBox="0 0 100 100" className="w-full h-full rotate-[-90deg]">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/5" />
                            <motion.circle
                                cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8"
                                strokeDasharray="283"
                                initial={{ strokeDashoffset: 283 }}
                                animate={{ strokeDashoffset: 283 - (283 * (result.riskScore / 10)) }}
                                transition={{ duration: 1.5, ease: "easeOut" }}
                                className={rs.text}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className={cn("text-6xl font-black tracking-tighter", rs.text)}>{result.riskScore}</span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Risk Index</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
                {/* Tabs Navigation */}
                <div className="xl:col-span-12">
                    <div className="flex items-center gap-2 p-1.5 bg-[#020617]/80 backdrop-blur-xl border border-white/10 rounded-[1.5rem] w-fit">
                        {[
                            { id: "overview", label: "Sector Overview" },
                            { id: "data", label: "Data Transmission" },
                            { id: "rights", label: "Identity Privacy" },
                            { id: "risks", label: "Risk Vectors" }
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveResultTab(tab.id as any)}
                                className={cn(
                                    "px-6 py-2.5 rounded-[1.1rem] text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                                    activeResultTab === tab.id ? "bg-blue-600 text-white shadow-[0_0_20px_rgba(37,99,235,0.4)]" : "text-slate-500 hover:text-slate-300"
                                )}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Active Content */}
                <div className="xl:col-span-8 space-y-6">
                    <div className="bg-[#0f172a]/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 min-h-[500px]">
                        <AnimatePresence mode="wait">
                            {activeResultTab === "overview" && (
                                <motion.div
                                    key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                    className="space-y-8"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {result.clauses.map((clause: any, i: number) => (
                                            <div key={i} className="p-6 bg-[#020617]/50 border border-white/5 rounded-2xl group hover:border-white/10 transition-all">
                                                <div className="flex items-center justify-between mb-4">
                                                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{clause.category}</span>
                                                    <div className={cn("w-2 h-2 rounded-full", clause.riskLevel === 'high' ? "bg-rose-500" : clause.riskLevel === 'moderate' ? "bg-amber-500" : "bg-emerald-500")} />
                                                </div>
                                                <h4 className="text-white font-bold mb-2">{clause.section}</h4>
                                                <p className="text-xs text-slate-400 leading-relaxed font-medium">{clause.summary}</p>
                                            </div>
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {activeResultTab === "data" && (
                                <motion.div key="data" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                                    {[
                                        { title: "Personal Data Collected", items: result.dataUsage.collected, color: "text-blue-400" },
                                        { title: "Extraction Purpose", items: result.dataUsage.purpose, color: "text-indigo-400" },
                                        { title: "Third-Party Channels", items: result.dataUsage.sharedWith, color: "text-purple-400" }
                                    ].map((block, idx) => (
                                        <div key={idx} className="space-y-4">
                                            <h4 className={cn("text-xs font-black uppercase tracking-[0.3em]", block.color)}>{block.title}</h4>
                                            <div className="flex flex-wrap gap-3">
                                                {block.items.map((it: any, j: number) => (
                                                    <div key={j} className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-[10px] font-bold text-slate-300">
                                                        {it}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </motion.div>
                            )}

                            {activeResultTab === "rights" && (
                                <motion.div key="rights" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                    {result.rights.map((right: any, i: number) => (
                                        <div key={i} className="p-6 border border-white/5 rounded-3xl bg-white/[0.02]">
                                            <div className="flex items-center gap-4 mb-3">
                                                <div className="p-2 bg-emerald-500/10 rounded-xl">
                                                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                                                </div>
                                                <h4 className="font-bold text-white tracking-widest uppercase text-sm">{right.action}</h4>
                                            </div>
                                            <p className="text-slate-400 text-xs font-medium pl-10">{right.explanation}</p>
                                        </div>
                                    ))}
                                </motion.div>
                            )}

                            {activeResultTab === "risks" && (
                                <motion.div key="risks" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                                    {result.redFlags && result.redFlags.length > 0 ? (
                                        result.redFlags.map((flag: any, i: number) => (
                                            <div key={i} className="p-6 border border-rose-500/20 rounded-3xl bg-rose-500/5 group">
                                                <div className="flex items-center gap-4 mb-2">
                                                    <ShieldAlert className="w-5 h-5 text-rose-500" />
                                                    <h4 className="font-bold text-rose-400 tracking-widest uppercase text-sm">Critical Flag</h4>
                                                </div>
                                                <p className="text-slate-300 text-xs font-medium pl-9 leading-relaxed">{flag}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                                            <div className="p-4 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                                                {result.riskScore > 0 ? (
                                                    <ShieldAlert className="w-8 h-8 text-amber-400" />
                                                ) : (
                                                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                                                )}
                                            </div>
                                            <div className="space-y-1">
                                                <h4 className="text-lg font-bold text-white uppercase tracking-tighter">
                                                    {result.riskScore > 0 ? "Minimal Risk Vectors" : "No risks identified"}
                                                </h4>
                                                <p className="text-sm text-slate-500 font-medium">
                                                    {result.riskScore > 0 
                                                        ? "Our intelligence engine detected minor tracking vectors but no critical security failures." 
                                                        : "Our intelligence engine found no critical threats in this document."}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Side Sidebar - Actions / Quick Summary */}
                <div className="xl:col-span-4 space-y-8">
                    <div className="p-8 bg-blue-600 rounded-[2.5rem] shadow-[0_20px_60px_rgba(37,99,235,0.3)] relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
                        <div className="relative z-10 space-y-6">
                            <h3 className="text-xl font-black text-white uppercase tracking-tighter">Instant Identity Action</h3>
                            <p className="text-white/70 text-xs leading-relaxed font-medium">
                                Based on this analysis, we recommend immediate steps to harden your privacy surface.
                            </p>
                            <div className="space-y-3">
                                <button 
                                    onClick={handleDownloadPDF}
                                    disabled={isExporting}
                                    className="w-full py-4 bg-white text-blue-600 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-50 transition-colors disabled:opacity-50"
                                >
                                    {isExporting ? "Generating..." : "Download PDF Intelligence"}
                                </button>
                                <button 
                                    onClick={handleEmailCompliance}
                                    disabled={isExporting}
                                    className="w-full py-4 bg-white/20 border border-white/30 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-white/30 transition-colors disabled:opacity-50"
                                >
                                    {isExporting ? "Dispatching..." : "Email to Compliance"}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#0f172a]/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 space-y-6">
                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Historical Comparison</h4>
                        <div className="space-y-4">
                            {[
                                { 
                                    v: "v2.1", 
                                    date: "Jan 12, 2026", 
                                    health: url.includes('google') ? "-4%" : "+2%",
                                    color: url.includes('google') ? "text-rose-500" : "text-emerald-500"
                                },
                                { 
                                    v: "v1.9", 
                                    date: "Oct 24, 2025", 
                                    health: "+8% Health",
                                    color: "text-emerald-500"
                                }
                            ].map((hist, i) => (
                                <div key={i} className={cn("flex gap-4 items-center p-4 bg-white/5 rounded-2xl border border-white/5", i > 0 && "opacity-40 grayscale")}>
                                    <History className="w-5 h-5 text-slate-400" />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Version {hist.v}</span>
                                        <span className="text-[9px] text-slate-500">{hist.date}</span>
                                    </div>
                                    <div className={cn("ml-auto font-bold text-xs", hist.color)}>{hist.health}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

return (
    <div className="space-y-8 pb-20">
        {/* Header section */}
        <div className="relative p-10 border border-white/10 rounded-[2.5rem] bg-[#020617]/50 backdrop-blur-3xl overflow-hidden group">
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent shadow-[0_0_20px_rgba(59,130,246,0.5)]" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-3 text-blue-400 font-black text-[10px] uppercase tracking-[0.4em]">
                        <BrainCircuit className="w-4 h-4" />
                        AI Legal Intelligence
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter uppercase">
                        Policy <span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-indigo-500">Intelligence</span>
                    </h1>
                    <p className="text-slate-400 font-medium max-w-xl">
                        Transform dense legal terminology into actionable intelligence. Decode risks, data usage, and your rights in seconds.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="px-5 py-3 bg-white/5 border border-white/10 rounded-2xl flex items-center gap-3">
                        <History className="w-5 h-5 text-slate-500" />
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">History</span>
                            <span className="text-sm font-bold text-white">12 Scans</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
            {/* Main Input Panel */}
            <div className="xl:col-span-8 space-y-6">
                <div className="bg-[#0f172a]/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden group">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                                <FileSearch className="w-6 h-6 text-blue-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white tracking-tight">Intelligence Terminal</h3>
                        </div>

                        <div className="flex items-center gap-2 p-1 bg-[#020617] border border-white/5 rounded-xl">
                            {[
                                { id: 'manual', label: 'Manual Feed' },
                                { id: 'url', label: 'Extension Mock (URL)' }
                            ].map((m) => (
                                <button
                                    key={m.id}
                                    onClick={() => setInputMode(m.id as any)}
                                    className={cn(
                                        "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                        inputMode === m.id ? "bg-blue-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                                    )}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-3">
                            <select
                                value={docType}
                                onChange={(e) => setDocType(e.target.value)}
                                className="bg-[#020617] border border-white/10 text-slate-300 text-[11px] font-black uppercase tracking-widest px-4 py-2 rounded-xl outline-none focus:border-blue-500/50"
                            >
                                <option>Terms of Service</option>
                                <option>Privacy Policy</option>
                                <option>Cookie Policy</option>
                                <option>Community Guidelines</option>
                            </select>
                        </div>
                    </div>

                    <div className="relative">
                        {inputMode === 'manual' ? (
                            <>
                                <textarea
                                    value={policyText}
                                    onChange={(e) => setPolicyText(e.target.value)}
                                    placeholder="Paste the legal text here (ToS, Privacy Policy, etc.). Minimum 300 words recommended for high-fidelity analysis..."
                                    className="w-full min-h-[450px] bg-[#020617]/50 border border-white/5 rounded-[2rem] p-8 text-slate-300 font-mono text-sm leading-relaxed outline-none focus:border-blue-500/20 transition-all resize-none shadow-inner"
                                />

                                <div className="absolute bottom-6 right-8 flex items-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] pointer-events-none">
                                    <span>Words: {wordCount}</span>
                                    <div className="w-px h-3 bg-white/10" />
                                    <span>Chars: {charCount}</span>
                                </div>
                            </>
                        ) : (
                            <div className="min-h-[450px] bg-[#020617]/50 border border-white/5 rounded-[2rem] p-12 flex flex-col items-center justify-center text-center space-y-8">
                                <div className="p-6 bg-blue-500/10 rounded-[2rem] border border-blue-500/20 relative">
                                    <div className="absolute -top-2 -right-2 bg-blue-500 text-white text-[8px] font-black px-2 py-1 rounded-full animate-bounce">ELITE</div>
                                    <Search className="w-12 h-12 text-blue-400" />
                                </div>
                                <div className="space-y-2 max-w-sm">
                                    <h4 className="text-xl font-bold text-white uppercase tracking-tighter">URL Scanner Mode {error && <span className="text-rose-500 text-xs ml-2">— Error: {error}</span>}</h4>
                                    <p className="text-sm text-slate-400 font-medium">{error ? "Analysis failed. Please check the URL and try again." : "Link the policy URL directly. We'll crawl the legalese and perform real-time reconstruction."}</p>
                                </div>
                                <input
                                    type="text"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="https://example.com/terms"
                                    className="w-full max-w-md bg-[#020617] border border-white/10 rounded-2xl px-6 py-4 text-blue-400 font-mono text-sm outline-none focus:border-blue-500/50 transition-all"
                                />
                                <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    <Lock className="w-3 h-3" />
                                    <span>Identity Protected Crawling Enabled</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-8 flex items-center justify-between">
                        <div className="flex items-center gap-6">
                            <div className="space-y-1">
                                <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Analysis Depth</div>
                                <div className="flex items-center gap-2 p-1 bg-[#020617] border border-white/5 rounded-xl">
                                    {['Simple', 'Moderate', 'Expert'].map((lvl) => (
                                        <button
                                            key={lvl}
                                            onClick={() => setDepth(lvl.toLowerCase())}
                                            className={cn(
                                                "px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                                                depth === lvl.toLowerCase() ? "bg-blue-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-300"
                                            )}
                                        >
                                            {lvl}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleAnalyze}
                            disabled={isAnalyzing || (inputMode === 'manual' ? wordCount < 100 : !url.includes('.'))}
                            className={cn(
                                "flex items-center gap-3 px-10 py-4 rounded-2xl font-black uppercase tracking-[0.2em] transition-all group active:scale-95 shadow-2xl",
                                (isAnalyzing || (inputMode === 'manual' ? wordCount < 100 : !url.includes('.')))
                                    ? "bg-slate-800 text-slate-500 cursor-not-allowed border border-white/5"
                                    : "bg-blue-600 text-white hover:bg-blue-500 hover:shadow-[0_0_30px_rgba(59,130,246,0.5)] border border-blue-400/20"
                            )}
                        >
                            {isAnalyzing ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Decoding...</span>
                                </>
                            ) : (
                                <>
                                    <Zap className="w-5 h-5 group-hover:fill-current" />
                                    <span>Analyze Policy</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Side Config / Metadata */}
            <div className="xl:col-span-4 space-y-8">
                {/* Security Badge */}
                <div className="p-8 border border-emerald-500/20 rounded-[2rem] bg-emerald-500/5 backdrop-blur-xl group">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20">
                            <Lock className="w-6 h-6 text-emerald-400" />
                        </div>
                        <h4 className="font-bold text-white uppercase tracking-widest text-sm">Secure Analysis</h4>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">
                        Your text is analyzed in an isolated compute environment. We do not store original copies of legal documents unless you opt for version history tracking.
                    </p>
                </div>

                {/* Browser Extension Kit */}
                <div className="bg-gradient-to-br from-indigo-900/40 to-blue-900/20 backdrop-blur-3xl border border-indigo-500/20 rounded-[2.5rem] p-8 space-y-6 relative overflow-hidden group">
                    <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-500/10 blur-3xl rounded-full group-hover:bg-indigo-500/20 transition-all duration-700" />
                    <div className="relative z-10 space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                                <Sparkles className="w-5 h-5 text-indigo-400" />
                            </div>
                            <h4 className="text-xs font-black text-white uppercase tracking-[0.4em]">Browser Kit</h4>
                        </div>
                        <h3 className="text-lg font-black text-white leading-tight uppercase tracking-tighter">CivisGuard <span className="text-indigo-400">Sidekick</span></h3>
                        <p className="text-[10px] text-slate-400 font-medium leading-relaxed">Analyze policies directly on the fly while browsing. No more manual copying.</p>
                        <button
                            onClick={() => window.open('/extension-kit.zip')}
                            className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
                        >
                            Generate Extension Kit
                        </button>
                    </div>
                </div>

                {/* Quick Tips */}
                <div className="bg-[#0f172a]/40 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-8 space-y-6">
                    <h4 className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em]">Intelligence Focus</h4>
                    <div className="space-y-4">
                        {[
                            { icon: ShieldAlert, label: "Risk Mitigation", desc: "Detection of arbitration & liability waivers" },
                            { icon: User, label: "User Rights", desc: "Breakdown of data ownership & deletion" },
                            { icon: Eye, label: "Data Exposure", desc: "Clarifying third-party sharing policies" }
                        ].map((item, i) => (
                            <div key={i} className="flex gap-4 group cursor-default">
                                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 group-hover:border-blue-500/30 group-hover:bg-blue-500/10 transition-all">
                                    <item.icon className="w-4 h-4 text-slate-400 group-hover:text-blue-400 transition-colors" />
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs font-bold text-white block">{item.label}</span>
                                    <span className="text-[10px] text-slate-500 font-medium leading-relaxed">{item.desc}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>

        {/* Analysis Progress Overlay (Alternative to raw logs for now) */}
        <AnimatePresence>
            {isAnalyzing && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] bg-[#020617]/90 backdrop-blur-xl flex flex-col items-center justify-center p-10"
                >
                    <div className="max-w-md w-full space-y-10">
                        <div className="flex flex-col items-center space-y-6">
                            <div className="relative w-24 h-24">
                                <div className="absolute inset-0 rounded-full border-4 border-blue-500/10" />
                                <motion.div
                                    className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent"
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                />
                                <div className="absolute inset-4 rounded-full bg-blue-500/10 flex items-center justify-center">
                                    <Sparkles className="w-6 h-6 text-blue-400 animate-pulse" />
                                </div>
                            </div>
                            <div className="text-center space-y-2">
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Initializing Pulse Scan</h3>
                                <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">Intelligence Engine Stage {progress < 30 ? '1' : progress < 70 ? '2' : '3'} of 10</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                <motion.div
                                    className="h-full bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,1)]"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                />
                            </div>
                            <div className="flex justify-between text-[8px] font-black text-slate-600 uppercase tracking-widest">
                                <span>Parsing Semantics</span>
                                <span>{progress}% Complete</span>
                            </div>
                        </div>

                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 font-mono text-[10px] text-blue-400/70 space-y-2">
                            <div className="flex gap-4">
                                <span className="text-blue-500/40">[0.012s]</span>
                                <span>Cleaning policy artifacts...</span>
                            </div>
                            {progress > 20 && (
                                <div className="flex gap-4">
                                    <span className="text-blue-500/40">[0.045s]</span>
                                    <span>Detected document type: {docType}</span>
                                </div>
                            )}
                            {progress > 45 && (
                                <div className="flex gap-4">
                                    <span className="text-blue-500/40">[0.122s]</span>
                                    <span>Analyzing clause hierarchies...</span>
                                </div>
                            )}
                            {progress > 70 && (
                                <div className="flex gap-4 text-emerald-400/70">
                                    <span className="text-emerald-500/40">[0.258s]</span>
                                    <span>Mapping risk vectors: Account Termination</span>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    </div>
);
};

const User = ({ className }: { className?: string }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
    </svg>
);
