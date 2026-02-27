"use client";

import React, { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { Info, Lock, Chrome, Instagram, Twitter, Youtube, AlertCircle, Loader2, Fingerprint } from "lucide-react";
import { cn } from "@/lib/utils";

interface ConnectAccountsViewProps {
    onStart: (inputs: { email: string, fullName: string, handle: string, phone: string, domain: string }) => void;
}

export const ConnectAccountsView = ({ onStart }: ConnectAccountsViewProps) => {
    const [connections, setConnections] = useState<Record<string, "none" | "pending" | "connected">>({
        google: "none",
        instagram: "none",
        twitter: "none"
    });

    useEffect(() => {
        let mounted = true;
        fetch('/api/digital-profile/status')
            .then(res => res.json())
            .then(data => {
                if (mounted && data) {
                    setConnections({
                        google: data.hasGoogleData ? "connected" : "none",
                        instagram: data.hasInstagramData ? "connected" : "none",
                        twitter: data.hasTwitterData ? "connected" : "none"
                    });
                }
            })
            .catch(console.error);
        return () => { mounted = false; };
    }, []);
    const [email, setEmail] = useState("");
    const [fullName, setFullName] = useState("");
    const [handle, setHandle] = useState("");
    const [phone, setPhone] = useState("");
    const [domain, setDomain] = useState("");
    const [emailError, setEmailError] = useState("");
    const [handleError, setHandleError] = useState("");
    const [phoneError, setPhoneError] = useState("");
    const [isStarting, setIsStarting] = useState(false);

    const handleConnect = async (platform: string) => {
        if (platform === "google") {
            window.location.href = '/api/digital-profile/connect-google';
            return;
        }
        if (platform === "instagram") {
            window.location.href = '/api/digital-profile/connect-instagram';
            return;
        }
        if (platform === "twitter") {
            window.location.href = '/api/digital-profile/connect-twitter';
            return;
        }
    };

    const hasAnyConnection = Object.values(connections).includes("connected") || (email && !emailError) || (handle && !handleError);

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setEmail(val);
        if (val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
            setEmailError("Invalid email format");
        } else {
            setEmailError("");
        }
    };

    const handleHandleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setHandle(val);
        if (val && /\s/.test(val)) {
            setHandleError("Handles cannot contain spaces");
        } else {
            setHandleError("");
        }
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setPhone(val);
        if (val && !/^\+?[0-9\s\-()]{7,}$/.test(val)) {
            setPhoneError("Invalid phone format");
        } else {
            setPhoneError("");
        }
    };

    const handleStartClick = () => {
        setIsStarting(true);
        setTimeout(() => {
            onStart({ email, fullName, handle, phone, domain });
        }, 800);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Ambient Lighting */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-900/10 blur-[150px] rounded-full pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="max-w-2xl w-full relative z-10 flex flex-col items-center"
            >
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-black text-white uppercase tracking-tighter mb-4 drop-shadow-[0_0_20px_rgba(255,255,255,0.2)]">
                        Establish Intelligence <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">Links</span>
                    </h1>
                    <p className="text-slate-400 text-sm md:text-base mb-6 max-w-lg mx-auto leading-relaxed">
                        To construct an accurate Digital Profile, the system requires telemetry access. Connect your high-value nodes below.
                    </p>
                    <div className="inline-flex items-center gap-2 group relative cursor-help">
                        <Lock className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest group-hover:text-slate-300 transition-colors">
                            Zero-knowledge protocol. Authorized extraction only.
                        </span>

                        {/* Tooltip */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-64 bg-[#020617]/90 backdrop-blur-xl border border-white/10 p-3 rounded-lg text-[10px] text-slate-300 font-mono tracking-widest text-center shadow-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                            We only access data you explicitly authorize via OAuth. You can sever the connection at any time.
                            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#020617] border-b border-r border-white/10 rotate-45" />
                        </div>
                    </div>
                </div>

                {/* Connection Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full mb-12">
                    {[
                        { id: "google", label: "YouTube (via Google)", icon: Youtube, color: "text-red-400 border-red-500/20 hover:border-red-500/40 hover:bg-red-500/5", glow: "shadow-[0_0_15px_rgba(248,113,113,0.1)]" },
                        { id: "instagram", label: "Instagram", icon: Instagram, color: "text-pink-400 border-pink-500/20 hover:border-pink-500/40 hover:bg-pink-500/5", glow: "shadow-[0_0_15px_rgba(244,114,182,0.1)]" },
                        { id: "twitter", label: "Twitter (X)", icon: Twitter, color: "text-sky-400 border-sky-500/20 hover:border-sky-500/40 hover:bg-sky-500/5", glow: "shadow-[0_0_15px_rgba(56,189,248,0.1)]" },
                    ].map((platform) => {
                        const state = connections[platform.id];

                        return (
                            <button
                                key={platform.id}
                                onClick={() => state === "none" && handleConnect(platform.id)}
                                disabled={state !== "none"}
                                className={cn(
                                    "flex items-center justify-between p-4 rounded-xl border bg-[#020617]/60 backdrop-blur-xl transition-all duration-300",
                                    state === "none" ? platform.color :
                                        state === "pending" ? "border-slate-500/30 bg-slate-500/5 opacity-70" :
                                            "border-emerald-500/30 bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                                )}
                            >
                                <div className="flex items-center gap-4">
                                    <platform.icon className={cn("w-6 h-6", state === "connected" ? "text-emerald-400" : "")} />
                                    <span className={cn("text-sm font-bold uppercase tracking-wider", state === "connected" ? "text-emerald-100" : "text-white")}>
                                        {platform.label}
                                    </span>
                                </div>
                                <div className="flex items-center justify-center w-6 h-6">
                                    {state === "none" && <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />}
                                    {state === "pending" && <Loader2 className="w-4 h-4 text-slate-400 animate-spin" />}
                                    {state === "connected" && (
                                        <div className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50">
                                            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,1)]" />
                                        </div>
                                    )}
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Additional Inputs */}
                <div className="w-full bg-[#020617]/50 backdrop-blur-xl border border-white/5 rounded-2xl p-6 mb-12 shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]">
                    <div className="flex flex-col gap-2 mb-6 border-b border-white/5 pb-4">
                        <div className="flex items-center gap-2">
                            <Info className="w-4 h-4 text-sky-400" />
                            <h3 className="text-[10px] font-black text-sky-400 uppercase tracking-[0.3em]">Public Surface OSINT Inputs</h3>
                        </div>
                        <p className="text-[9px] text-slate-500 font-medium">
                            We analyze publicly indexed and open-source data only. No private accounts or restricted systems are accessed.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="md:col-span-2">
                            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-2 flex items-center justify-between">
                                Full Name (Primary Identifier)
                                <span className="text-[9px] text-blue-500 flex items-center gap-1"><Fingerprint className="w-2.5 h-2.5" /> High confidence match</span>
                            </label>
                            <input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="JOHN ARTHUR DOE"
                                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-white/20 focus:outline-none focus:border-sky-500/50 transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-2">Primary Target Email</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={email}
                                    onChange={handleEmailChange}
                                    placeholder="SCAN@TARGET.COM"
                                    className={cn(
                                        "w-full bg-white/[0.03] border rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-white/20 focus:outline-none transition-all",
                                        emailError ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-sky-500/50"
                                    )}
                                />
                                {emailError && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-red-400 text-[10px] font-bold">
                                        <AlertCircle className="w-3 h-3" /> {emailError}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-2">Public Handles (Comma Separated)</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={handle}
                                    onChange={handleHandleChange}
                                    placeholder="@USERNAME, TARGET_ID"
                                    className={cn(
                                        "w-full bg-white/[0.03] border rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-white/20 focus:outline-none transition-all",
                                        handleError ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-sky-500/50"
                                    )}
                                />
                                {handleError && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-red-400 text-[10px] font-bold">
                                        <AlertCircle className="w-3 h-3" /> {handleError}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-2">Phone Number (Optional)</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={phone}
                                    onChange={handlePhoneChange}
                                    placeholder="+1 (555) 000-0000"
                                    className={cn(
                                        "w-full bg-white/[0.03] border rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-white/20 focus:outline-none transition-all",
                                        phoneError ? "border-red-500/50 focus:border-red-500" : "border-white/10 focus:border-sky-500/50"
                                    )}
                                />
                                {phoneError && (
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-red-400 text-[10px] font-bold">
                                        <AlertCircle className="w-3 h-3" /> {phoneError}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-2">Domain / URL (Optional)</label>
                            <input
                                type="text"
                                value={domain}
                                onChange={(e) => setDomain(e.target.value)}
                                placeholder="EXAMPLE.COM"
                                className="w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-white/20 focus:outline-none focus:border-sky-500/50 transition-all"
                            />
                        </div>
                    </div>
                </div>

                {/* CTA */}
                <div className="flex justify-center w-full">
                    <button
                        onClick={handleStartClick}
                        disabled={!hasAnyConnection || isStarting}
                        className={cn(
                            "relative overflow-hidden group px-12 py-4 rounded-2xl font-black uppercase tracking-[0.3em] transition-all duration-500 text-sm",
                            hasAnyConnection && !isStarting
                                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_0_30px_rgba(59,130,246,0.5)] hover:shadow-[0_0_50px_rgba(79,70,229,0.7)] hover:-translate-y-1"
                                : "bg-white/5 text-slate-500 cursor-not-allowed border border-white/5"
                        )}
                    >
                        {isStarting ? (
                            <div className="flex items-center gap-3">
                                <Loader2 className="w-5 h-5 animate-spin" />
                                INITIATING...
                            </div>
                        ) : (
                            <span className="relative z-10">Start Deep Scan</span>
                        )}
                        {hasAnyConnection && !isStarting && (
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out" />
                        )}
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
