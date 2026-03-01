"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, User, Brain, Shield, Info, ExternalLink, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Message {
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
    category?: string;
}

export default function ChatInterface({ snapshot }: { snapshot: any }) {
    const [messages, setMessages] = useState<Message[]>([
        {
            role: "assistant",
            content: "I am your Privacy Copilot. I've analyzed your privacy snapshot. Ask me anything about your digital security, risk factors, or how to improve your privacy score.",
            timestamp: new Date()
        }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, loading]);

    const handleSend = async () => {
        if (!input.trim() || loading) return;

        const userMsg: Message = { role: "user", content: input, timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setLoading(true);

        try {
            const res = await fetch("/api/privacy-copilot/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    messages: messages.concat(userMsg).map(m => ({ role: m.role, content: m.content }))
                })
            });

            const data = await res.json();
            if (data.error) throw new Error(data.error);

            setMessages(prev => [...prev, {
                role: "assistant",
                content: data.message.content,
                timestamp: new Date(),
                category: data.category
            }]);
        } catch (error: any) {
            setMessages(prev => [...prev, {
                role: "assistant",
                content: `Protocol Error: ${error.message}. Ensure AI API key is configured.`,
                timestamp: new Date()
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-[#0f172a] border border-white/10 rounded-[32px] flex flex-col h-[700px] shadow-2xl relative overflow-hidden">
            {/* Chat Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600/10 rounded-lg flex items-center justify-center border border-blue-500/20">
                        <Brain size={16} className="text-blue-500" />
                    </div>
                    <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">Secure Intelligence Stream</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 rounded-full border border-emerald-500/20">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">End-to-End Encrypted</span>
                </div>
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide"
            >
                <AnimatePresence>
                    {messages.map((msg, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={cn(
                                "flex gap-4",
                                msg.role === "user" ? "flex-row-reverse" : "flex-row"
                            )}
                        >
                            <div className={cn(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border",
                                msg.role === "user" ? "bg-slate-800 border-white/10" : "bg-blue-600/10 border-blue-500/20"
                            )}>
                                {msg.role === "user" ? <User size={14} className="text-slate-400" /> : <Shield size={14} className="text-blue-500" />}
                            </div>

                            <div className={cn(
                                "max-w-[80%] p-4 rounded-2xl text-[11px] font-medium leading-relaxed tracking-wide",
                                msg.role === "user"
                                    ? "bg-slate-800 text-slate-200 rounded-tr-none"
                                    : "bg-black/40 border border-white/5 text-slate-300 rounded-tl-none shadow-xl"
                            )}>
                                {msg.content}

                                {msg.role === "assistant" && (
                                    <div className="mt-4 flex flex-wrap gap-2">
                                        <Badge icon={Info} label="Verified Data" color="blue" />
                                        {snapshot?.exposure_risk_level === "High" && <Badge icon={AlertTriangle} label="Action Required" color="red" />}
                                    </div>
                                )}

                                <div className="mt-2 text-[8px] font-black text-slate-600 uppercase tracking-widest">
                                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                    {loading && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                            <div className="w-8 h-8 rounded-lg bg-blue-600/10 flex items-center justify-center border border-blue-500/20">
                                <Brain size={14} className="text-blue-500 animate-pulse" />
                            </div>
                            <div className="bg-black/40 border border-white/5 p-4 rounded-2xl flex gap-1">
                                <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce" />
                                <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                                <div className="w-1 h-1 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-white/5 bg-black/20">
                <div className="relative flex items-center gap-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && handleSend()}
                        placeholder="Ask your Privacy Copilot..."
                        className="flex-1 bg-black/40 border border-white/10 rounded-2xl py-4 pl-6 pr-14 text-[11px] font-bold tracking-widest text-white focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-slate-700 h-[60px]"
                    />
                    <button
                        onClick={handleSend}
                        disabled={!input.trim() || loading}
                        className="absolute right-2 w-12 h-12 bg-blue-600 hover:bg-blue-500 disabled:opacity-20 disabled:grayscale rounded-xl flex items-center justify-center transition-all shadow-[0_5px_15px_rgba(37,99,235,0.3)] group active:scale-95"
                    >
                        <Send size={16} className="text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </button>
                </div>
                <div className="mt-4 flex items-center justify-center gap-8 opacity-40">
                    <Capability icon={Shield} label="Risk Analysis" />
                    <Capability icon={TrendingUp} label="Score Boosts" />
                    <Capability icon={Info} label="Policy Intel" />
                </div>
            </div>
        </div>
    );
}

function Badge({ icon: Icon, label, color }: any) {
    return (
        <div className={cn(
            "flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[8px] font-black uppercase tracking-widest",
            color === "blue" ? "bg-blue-500/5 border-blue-500/20 text-blue-500" : "bg-red-500/5 border-red-500/20 text-red-500"
        )}>
            <Icon size={10} />
            {label}
        </div>
    );
}

function Capability({ icon: Icon, label }: any) {
    return (
        <div className="flex items-center gap-2">
            <Icon size={10} className="text-slate-500" />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest">{label}</span>
        </div>
    );
}

import { TrendingUp } from "lucide-react";
