"use client";

import { motion } from "framer-motion";
import { Lock, Server, Cpu, Activity, ShieldCheck } from "lucide-react";

export const Security = () => {
    const specs = [
        { title: "TLS 1.3 Encryption", description: "All data in transit is protected by current industry standards.", icon: <Lock className="w-5 h-5" /> },
        { title: "AES-256 At Rest", description: "Static data is stored using military-grade encryption keys.", icon: <Server className="w-5 h-5" /> },
        { title: "Zero-Trust Architecture", description: "No implicit trust is granted based on network location.", icon: <ShieldCheck className="w-5 h-5" /> },
        { title: "Isolated ML Pipelines", description: "Machine learning models run in strictly ephemeral silos.", icon: <Cpu className="w-5 h-5" /> },
        { title: "Continuous Monitoring", description: "Automated auditing and real-time threat detection.", icon: <Activity className="w-5 h-5" /> },
    ];

    return (
        <section id="security" className="py-24 bg-brand-bg relative overflow-hidden border-t border-white/5 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-20"
                >
                    <h2 className="text-white mb-4">Security Is Foundational.</h2>
                    <p className="text-brand-text-secondary max-w-2xl mx-auto">
                        We build with a "Security-First" mindset, ensuring every layer of our stack is hardened against modern threats.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {specs.map((spec, index) => (
                        <motion.div
                            key={spec.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            className="p-8 rounded-2xl bg-brand-card/10 border border-white/5 hover:bg-brand-card/20 hover:border-brand-accent/20 transition-all group"
                        >
                            <div className="w-12 h-12 rounded-xl bg-brand-accent/10 flex items-center justify-center text-brand-accent mb-6 group-hover:scale-110 group-hover:bg-brand-accent group-hover:text-brand-bg transition-all duration-300">
                                {spec.icon}
                            </div>
                            <h3 className="text-white text-xl font-bold mb-3">{spec.title}</h3>
                            <p className="text-brand-text-secondary text-sm leading-relaxed">
                                {spec.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
