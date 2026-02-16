"use client";

import { motion } from "framer-motion";
import {
    ShieldCheck,
    Smartphone,
    FileSearch,
    Ghost,
    Lightbulb,
    History
} from "lucide-react";
import Link from "next/link";

export const Features = () => {
    const features = [
        {
            title: "Privacy Score Engine",
            description: "Explainable risk scoring based on permissions, policy signals, and behavioral inference patterns.",
            icon: ShieldCheck,
            bullets: [
                "Transparent weighted model",
                "Category breakdown",
                "Real-time recalculation",
                "No opaque black-box scoring"
            ],
            preview: (
                <div className="mt-6 flex items-center justify-center">
                    <div className="relative w-24 h-24 flex items-center justify-center border-2 border-brand-accent/20 rounded-full">
                        <span className="text-2xl font-bold text-white leading-none">74</span>
                        <div className="absolute inset-0 border-2 border-brand-accent rounded-full border-t-transparent animate-spin-slow rotate-[45deg]" />
                    </div>
                </div>
            )
        },
        {
            title: "App & Permission Intelligence",
            description: "Detect excessive or abnormal permission usage patterns across installed applications.",
            icon: Smartphone,
            bullets: [
                "Sensitive permission detection",
                "Background activity awareness",
                "Risk tier classification",
                "Anomaly detection"
            ]
        },
        {
            title: "Legal & Policy Risk Detection",
            description: "Transformer-based NLP analysis of privacy policies and terms-of-service.",
            icon: FileSearch,
            bullets: [
                "Risky clause detection",
                "Ambiguous language highlighting",
                "Data-sharing flags",
                "Policy transparency scoring"
            ]
        },
        {
            title: "Shadow Profile Visibility",
            description: "Reveal potential behavioral inferences that may be constructed from observable signals.",
            icon: Ghost,
            bullets: [
                "Inferred interests",
                "Behavioral categorization",
                "Spending pattern signals",
                "Device-based classification"
            ],
            footer: "“Inference insights are generated only from authorized metadata and publicly observable signals.”"
        },
        {
            title: "Actionable Privacy Recommendations",
            description: "Strategic guidance to lower your risk profile and improve your privacy score.",
            icon: Lightbulb,
            bullets: [
                "Risk-prioritized steps",
                "Permission adjustment guidance",
                "Estimated score improvement impact",
                "Policy awareness alerts"
            ]
        },
        {
            title: "Compliance & Legal Toolkit",
            description: "Enterprise-grade tools for exercising your data rights under major privacy laws.",
            icon: History,
            bullets: [
                "GDPR-aligned DSAR automation",
                "CCPA-ready templates",
                "Request tracking",
                "Exportable privacy reports"
            ]
        }
    ];

    return (
        <section id="features" className="py-24 bg-brand-bg relative overflow-hidden scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-20 max-w-[900px] mx-auto"
                >
                    <h2 className="text-white mb-6 tracking-tight lg:leading-tight">
                        Comprehensive Privacy Intelligence — <span className="text-brand-accent">In One Platform.</span>
                    </h2>
                    <p className="text-brand-text-secondary text-lg md:text-xl leading-relaxed">
                        CivisGuard combines explainable AI, behavioral inference detection, and legal analysis to reveal how your digital footprint may be interpreted.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-2 gap-8 mb-20">
                    {features.map((feature, index) => (
                        <motion.div
                            key={feature.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            className="p-8 rounded-brand bg-brand-card/40 backdrop-blur-sm border border-white/5 hover:border-brand-accent/20 transition-all group flex flex-col h-full"
                        >
                            <div className="flex items-start gap-4 mb-6">
                                <div className="p-3 rounded-xl bg-brand-accent/10 text-brand-accent group-hover:scale-110 transition-transform">
                                    <feature.icon className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-white mb-2 group-hover:text-brand-accent transition-colors">{feature.title}</h3>
                                    <p className="text-brand-text-secondary text-sm leading-relaxed mb-6">{feature.description}</p>
                                </div>
                            </div>

                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-auto">
                                {feature.bullets.map(bullet => (
                                    <li key={bullet} className="flex items-center gap-2 text-xs text-brand-text-secondary">
                                        <div className="w-1 h-1 rounded-full bg-brand-accent/40" />
                                        {bullet}
                                    </li>
                                ))}
                            </ul>

                            {feature.preview}

                            {feature.footer && (
                                <p className="mt-8 pt-6 border-t border-white/5 text-[10px] italic text-brand-text-secondary opacity-60 leading-relaxed">
                                    {feature.footer}
                                </p>
                            )}
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center pt-8"
                >
                    <h4 className="text-white mb-8">Start Understanding Your Digital Footprint.</h4>
                    <Link href="/signup" className="bg-white text-brand-bg px-10 py-4 rounded-button font-bold hover:bg-white/90 transition-all active:scale-95 shadow-xl shadow-white/5">
                        Create Account
                    </Link>
                </motion.div>
            </div>
        </section>
    );
};
