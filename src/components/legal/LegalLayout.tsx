"use client";

import { motion } from "framer-motion";
import { Shield, ArrowLeft, Clock, FileText, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface LegalLayoutProps {
    title: string;
    subtitle: string;
    lastUpdated: string;
    version: string;
    summaryItems: string[];
    children: React.ReactNode;
}

export function LegalLayout({
    title,
    subtitle,
    lastUpdated,
    version,
    summaryItems,
    children
}: LegalLayoutProps) {
    return (
        <div className="min-h-screen bg-[#060607] text-gray-300 font-sans selection:bg-brand-accent/30">
            {/* Simple Top Nav */}
            <nav className="fixed top-0 left-0 right-0 z-50 bg-[#060607]/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2 group">
                        <ArrowLeft className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                        <span className="text-sm font-medium text-gray-500 group-hover:text-white transition-colors">Back to Home</span>
                    </Link>
                    <div className="flex items-center gap-2">
                        <Shield className="w-5 h-5 text-brand-accent" />
                        <span className="font-bold text-white tracking-tight">Civis<span className="text-brand-accent">Guard</span></span>
                    </div>
                </div>
            </nav>

            <main className="pt-32 pb-24 px-6">
                <div className="max-w-[800px] mx-auto space-y-16">
                    {/* SECTION 1 — Hero */}
                    <div className="space-y-4">
                        <motion.h1
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-5xl font-bold text-white tracking-tight"
                        >
                            {title}
                        </motion.h1>
                        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                                <Clock className="w-4 h-4" />
                                Last updated: {lastUpdated}
                            </div>
                            <div className="flex items-center gap-2">
                                <FileText className="w-4 h-4" />
                                Version: {version}
                            </div>
                        </div>
                    </div>

                    {/* SECTION 2 — Plain Language Summary */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white/5 border border-white/10 rounded-3xl p-8 relative overflow-hidden group"
                    >
                        <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                            <Shield className="w-32 h-32 text-white" />
                        </div>

                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-bold text-white">Plain Language Summary</h2>
                            <span className="bg-blue-500/10 text-blue-400 text-[10px] uppercase tracking-widest font-bold px-3 py-1 rounded-full border border-blue-500/20">
                                Human-Readable Summary
                            </span>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            {summaryItems.map((item, i) => (
                                <div key={i} className="flex items-start gap-3">
                                    <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
                                    <span className="text-sm text-gray-300">{item}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <hr className="border-white/5" />

                    {/* SECTION 3 — Full Legal Text */}
                    <div className="prose prose-invert prose-blue max-w-none legal-content">
                        {children}
                    </div>
                </div>
            </main>

            {/* Simple Footer */}
            <footer className="border-t border-white/5 py-12 px-6 bg-black/20">
                <div className="max-w-[800px] mx-auto text-center space-y-4">
                    <p className="text-xs text-gray-600">
                        &copy; {new Date().getFullYear()} CivisGuard. All rights reserved.
                    </p>
                    <div className="flex justify-center gap-6 text-xs text-gray-500">
                        <Link href="/legal/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
                        <Link href="/legal/terms" className="hover:text-white transition-colors">Terms of Service</Link>
                    </div>
                </div>
            </footer>

            <style jsx global>{`
                .legal-content h1, .legal-content h2, .legal-content h3 {
                    color: white;
                    margin-top: 2.5rem;
                    margin-bottom: 1rem;
                    font-weight: 700;
                    letter-spacing: -0.025em;
                }
                .legal-content h2 { font-size: 1.5rem; }
                .legal-content h3 { font-size: 1.125rem; }
                .legal-content p {
                    line-height: 1.8;
                    margin-bottom: 1.5rem;
                    color: #9ca3af;
                }
                .legal-content ul, .legal-content ol {
                    margin-bottom: 1.5rem;
                    padding-left: 1.5rem;
                }
                .legal-content li {
                    margin-bottom: 0.5rem;
                    color: #9ca3af;
                }
            `}</style>
        </div>
    );
}
