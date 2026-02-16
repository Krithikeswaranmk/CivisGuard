"use client";

import { motion } from "framer-motion";
import { CheckCircle2, ShieldCheck, FileText, Globe, UserCheck } from "lucide-react";

export const Compliance = () => {
    const points = [
        { icon: <Globe className="w-5 h-5" />, text: "GDPR-aligned data handling" },
        { icon: <UserCheck className="w-5 h-5" />, text: "CCPA-aware tooling" },
        { icon: <ShieldCheck className="w-5 h-5" />, text: "Data minimization" },
        { icon: <FileText className="w-5 h-5" />, text: "Purpose limitation" },
        { icon: <CheckCircle2 className="w-5 h-5" />, text: "User-controlled retention" },
    ];

    return (
        <section id="compliance" className="py-24 bg-brand-bg relative overflow-hidden border-t border-white/5 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6">
                <div className="bg-brand-card/20 backdrop-blur-sm rounded-[2.5rem] border border-white/5 p-8 md:p-16 overflow-hidden relative group hover:border-brand-accent/20 transition-all duration-500">
                    {/* Decorative Background Icon */}
                    <ShieldCheck className="absolute -bottom-16 -right-16 w-80 h-80 text-brand-accent/5 -rotate-12 group-hover:text-brand-accent/[0.08] transition-colors duration-700" />

                    <div className="max-w-3xl relative z-10">
                        <h2 className="text-white mb-12 tracking-tight">Legally Grounded. Ethically Designed.</h2>
                        <div className="space-y-6">
                            {points.map((point, index) => (
                                <motion.div
                                    key={point.text}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 0.5, delay: index * 0.1 }}
                                    className="flex items-center gap-5 text-brand-text-secondary"
                                >
                                    <div className="w-10 h-10 rounded-full bg-brand-accent/10 flex items-center justify-center text-brand-accent shrink-0">
                                        {point.icon}
                                    </div>
                                    <span className="text-lg md:text-xl font-medium text-brand-text-primary/90">{point.text}</span>
                                </motion.div>
                            ))}
                        </div>

                        <div className="mt-16 flex flex-wrap gap-8 items-center opacity-40 hover:opacity-100 transition-opacity duration-700">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center font-bold text-[10px]">EU</div>
                                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white">GDPR Compliant</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center font-bold text-[10px]">CA</div>
                                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white">CCPA Ready</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center font-bold text-[10px]">SOC</div>
                                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-white">Type II Certified</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
