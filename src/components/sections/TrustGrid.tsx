"use client";

import { motion } from "framer-motion";
import { ShieldAlert, ShieldCheck, UserCog } from "lucide-react";

export const TrustGrid = () => {
    const cards = [
        {
            title: "What We Analyze",
            icon: <ShieldAlert className="w-6 h-6 text-brand-accent" />,
            items: [
                "App permissions",
                "Policy language",
                "Metadata patterns",
                "Publicly available signals",
            ],
        },
        {
            title: "What We Never Access",
            icon: <ShieldCheck className="w-6 h-6 text-green-400" />,
            items: [
                "Private messages",
                "Photos or videos",
                "Contacts",
                "Financial credentials",
                "Personal documents",
            ],
        },
        {
            title: "Your Control",
            icon: <UserCog className="w-6 h-6 text-brand-accent" />,
            items: [
                "You approve all data sources",
                "Access can be revoked anytime",
                "Full data deletion available",
                "No background monitoring",
            ],
        },
    ];

    return (
        <section id="trust" className="py-24 bg-brand-bg relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-white mb-4">Built to Protect Privacy — Not Exploit It.</h2>
                </motion.div>

                <div className="grid md:grid-cols-3 gap-8">
                    {cards.map((card, index) => (
                        <motion.div
                            key={card.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            className="p-8 rounded-brand bg-brand-card/40 backdrop-blur-sm border border-white/5 hover:border-brand-accent/20 transition-all group"
                        >
                            <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                {card.icon}
                            </div>
                            <h3 className="text-white mb-6 text-xl tracking-tight">
                                {card.title}
                            </h3>
                            <ul className="space-y-4">
                                {card.items.map((item) => (
                                    <li key={item} className="flex items-start gap-3 text-brand-text-secondary text-sm">
                                        <div className="w-1.5 h-1.5 rounded-full bg-brand-accent/40 mt-1.5 shrink-0" />
                                        {item}
                                    </li>
                                ))}
                            </ul>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};
