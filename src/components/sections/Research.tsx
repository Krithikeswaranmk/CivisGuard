"use client";

import { motion } from "framer-motion";
import { BookOpen, ArrowRight } from "lucide-react";

export const Research = () => {
    return (
        <section id="research" className="py-24 bg-brand-bg relative overflow-hidden border-t border-white/5 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="rounded-[2rem] border border-white/5 bg-brand-card/20 p-8 md:p-14 relative overflow-hidden group hover:border-brand-accent/20 transition-all duration-500"
                    >
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.07] transition-opacity duration-700">
                            <BookOpen className="w-64 h-64" />
                        </div>
                        <h2 className="text-white mb-6 relative z-10 tracking-tight">Built on Research, Not Speculation.</h2>
                        <p className="text-brand-text-secondary text-lg mb-10 relative z-10 leading-relaxed">
                            CivisGuard's technology is the result of peer-reviewed privacy research and advancements in behavioral metadata analysis. We publish our core methodologies to invite technical scrutiny and ensure accountability.
                        </p>
                        <button className="flex items-center gap-3 text-brand-accent font-bold group/btn relative z-10 text-lg active:scale-95 transition-transform">
                            Read Our Research
                            <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-2 transition-transform duration-300" />
                        </button>
                    </motion.div>

                    <div className="hidden md:block">
                        <div className="relative p-8">
                            <div className="absolute inset-0 bg-brand-accent/5 blur-[100px] rounded-full" />
                            <div className="relative aspect-square rounded-3xl border border-white/5 bg-brand-card/10 backdrop-blur-sm p-8 flex flex-col justify-between overflow-hidden group">
                                <div className="space-y-6">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="space-y-3 opacity-40 group-hover:opacity-60 transition-opacity">
                                            <div className="h-2 bg-brand-accent/30 rounded-full w-full" />
                                            <div className="h-2 bg-brand-accent/10 rounded-full w-3/4" />
                                        </div>
                                    ))}
                                </div>
                                <div className="h-32 bg-gradient-to-t from-brand-accent/20 to-transparent rounded-xl flex items-end p-4">
                                    <div className="flex gap-2 items-end w-full">
                                        {[40, 70, 50, 90, 60, 80].map((h, i) => (
                                            <motion.div
                                                key={i}
                                                initial={{ height: 0 }}
                                                whileInView={{ height: `${h}%` }}
                                                transition={{ duration: 1, delay: i * 0.1 }}
                                                className="flex-1 bg-brand-accent/40 rounded-t-sm"
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};
