"use client";

import { motion } from "framer-motion";
import { UserPlus, Database, Search, Activity } from "lucide-react";

export const HowItWorks = () => {
    const steps = [
        {
            icon: <UserPlus className="w-6 h-6" />,
            title: "Secure Account Setup",
            description: "Create your encrypted profile and define your privacy parameters.",
        },
        {
            icon: <Database className="w-6 h-6" />,
            title: "Authorized Data Review",
            description: "Grant read-only access to specific metadata sources you choose.",
        },
        {
            icon: <Search className="w-6 h-6" />,
            title: "Privacy Intelligence Analysis",
            description: "Our isolated ML pipelines analyze signals and policy language.",
        },
        {
            icon: <Activity className="w-6 h-6" />,
            title: "Transparent Privacy Score",
            description: "Receive a readable score with a full breakdown of all inferences.",
        },
    ];

    return (
        <section id="how-it-works" className="py-24 bg-brand-bg relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-20"
                >
                    <h2 className="text-white mb-4">How CivisGuard Works</h2>
                    <p className="text-brand-text-secondary max-w-2xl mx-auto">
                        A secure, four-step process designed to give you total visibility into your digital presence.
                    </p>
                </motion.div>

                <div className="relative">
                    {/* Connecting Line (Desktop) */}
                    <div className="hidden md:block absolute top-[2.25rem] left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-transparent via-brand-accent/20 to-transparent" />

                    <div className="grid md:grid-cols-4 gap-12 relative z-10">
                        {steps.map((step, index) => (
                            <motion.div
                                key={step.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.6, delay: index * 0.1 }}
                                className="text-center group"
                            >
                                <div className="w-18 h-18 rounded-2xl bg-brand-card border border-white/5 flex items-center justify-center mx-auto mb-6 group-hover:border-brand-accent/40 shadow-lg shadow-black/20 transition-all duration-300 relative">
                                    <div className="absolute inset-0 bg-brand-accent/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                    <div className="text-brand-accent relative z-10 transition-transform group-hover:scale-110">
                                        {step.icon}
                                    </div>
                                </div>
                                <h3 className="text-white text-lg font-bold mb-3">{step.title}</h3>
                                <p className="text-brand-text-secondary text-sm leading-relaxed px-4">
                                    {step.description}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
