"use client";

import { motion } from "framer-motion";

export const PrivacyScore = () => {
    const breakdown = [
        { label: "Data Minimization", value: 85 },
        { label: "Policy Clarity", value: 62 },
        { label: "Permission Scoping", value: 78 },
        { label: "Inference Risk", value: 45 },
    ];

    return (
        <section className="py-24 bg-brand-bg/50 relative overflow-hidden border-t border-white/5">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="order-2 md:order-1"
                    >
                        <h2 className="text-white mb-6">A Score You Can Understand.</h2>
                        <p className="text-brand-text-secondary text-lg mb-8 leading-relaxed">
                            Our scoring model is transparent and explainable. Every component is visible, showing you exactly how we calculate your risk profile based on real-world metadata signals.
                        </p>

                        <div className="grid gap-6">
                            {breakdown.map((item, index) => (
                                <div key={item.label} className="space-y-3">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white font-medium">{item.label}</span>
                                        <span className="text-brand-accent font-mono">{item.value}%</span>
                                    </div>
                                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            whileInView={{ width: `${item.value}%` }}
                                            viewport={{ once: true }}
                                            transition={{ duration: 1.2, delay: index * 0.1, ease: "easeOut" }}
                                            className="h-full bg-brand-accent shadow-[0_0_10px_rgba(56,189,248,0.3)]"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="order-1 md:order-2 flex justify-center"
                    >
                        <div className="relative w-72 h-72 md:w-96 md:h-96 flex items-center justify-center">
                            {/* SVG Circle Progress */}
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    className="stroke-white/5 fill-none"
                                    strokeWidth="4"
                                />
                                <motion.circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    className="stroke-brand-accent fill-none"
                                    strokeWidth="4"
                                    strokeDasharray="282.7"
                                    initial={{ strokeDashoffset: 282.7 }}
                                    whileInView={{ strokeDashoffset: 282.7 * (1 - 0.74) }}
                                    viewport={{ once: true }}
                                    transition={{ duration: 2, ease: "circOut", delay: 0.2 }}
                                    strokeLinecap="round"
                                />
                            </svg>

                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.8, duration: 0.5 }}
                                >
                                    <span className="text-7xl md:text-8xl font-bold text-white tracking-tighter">
                                        74
                                    </span>
                                    <span className="text-brand-accent text-2xl font-bold">/100</span>
                                </motion.div>
                                <motion.span
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    transition={{ delay: 1.2, duration: 0.5 }}
                                    className="text-brand-text-secondary font-medium tracking-[0.2em] text-xs uppercase mt-4"
                                >
                                    Privacy Score
                                </motion.span>
                            </div>

                            {/* Ambient Glow */}
                            <div className="absolute inset-0 bg-brand-accent/10 blur-[100px] -z-10 rounded-full" />
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
