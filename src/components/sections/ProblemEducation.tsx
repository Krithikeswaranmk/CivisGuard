"use client";

import { motion } from "framer-motion";
import { AlertCircle, Target, Wallet, MapPin, Smartphone } from "lucide-react";

export const ProblemEducation = () => {
    const points = [
        { icon: <Target className="w-5 h-5" />, label: "Inferred interests" },
        { icon: <Wallet className="w-5 h-5" />, label: "Spending behavior estimation" },
        { icon: <AlertCircle className="w-5 h-5" />, label: "Health/lifestyle assumptions" },
        { icon: <MapPin className="w-5 h-5" />, label: "Location-based categorization" },
        { icon: <Smartphone className="w-5 h-5" />, label: "Device-based risk scoring" },
    ];

    return (
        <section className="py-24 relative overflow-hidden border-t border-white/5">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid md:grid-cols-2 gap-16 items-center">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                    >
                        <h2 className="text-white mb-8">Your Digital Footprint Is Larger Than You Think.</h2>
                        <p className="text-brand-text-secondary text-lg mb-8 leading-relaxed">
                            Every interaction you have online leaves a trail. Behavioral inference models use this metadata to build a profile of your life — often without you ever providing the data directly. They predict your habits, health, and financial status using signals you didn't know you were sending.
                        </p>
                        <div className="p-6 rounded-2xl bg-brand-accent/5 border border-brand-accent/10 inline-block">
                            <p className="text-white italic font-medium">
                                “CivisGuard makes invisible inferences visible.”
                            </p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8 }}
                        className="grid gap-4"
                    >
                        {points.map((point, index) => (
                            <motion.div
                                key={point.label}
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:border-brand-accent/20 transition-all group"
                            >
                                <div className="w-10 h-10 rounded-lg bg-brand-accent/10 flex items-center justify-center text-brand-accent group-hover:scale-110 transition-transform">
                                    {point.icon}
                                </div>
                                <span className="text-white font-medium">{point.label}</span>
                            </motion.div>
                        ))}
                    </motion.div>
                </div>
            </div>
        </section>
    );
};
