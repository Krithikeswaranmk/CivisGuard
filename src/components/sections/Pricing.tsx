"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";

export const Pricing = () => {
    const plans = [
        {
            name: "Starter",
            price: "Free",
            description: "For individuals beginning their privacy journey.",
            features: [
                "Basic privacy score",
                "Up to 10 apps analyzed",
                "2 policy analyses / month",
                "Basic recommendations",
                "Manual DSAR templates"
            ],
            cta: "Create Free Account",
            highlighted: false
        },
        {
            name: "Pro",
            price: "$12",
            period: "/month",
            description: "Comprehensive protection for power users.",
            features: [
                "Full privacy score breakdown",
                "Unlimited app analysis",
                "Behavioral inference visibility",
                "Unlimited policy analysis",
                "Real-time alerts",
                "Automated DSAR generation",
                "Exportable reports"
            ],
            cta: "Upgrade to Pro",
            highlighted: true,
            tag: "Most Popular"
        },
        {
            name: "Enterprise",
            price: "Custom",
            description: "Scalable privacy intelligence for teams.",
            features: [
                "Organization dashboard",
                "Employee privacy analytics",
                "API access",
                "Compliance reporting",
                "SLA guarantees",
                "Dedicated support"
            ],
            cta: "Contact Sales",
            highlighted: false
        }
    ];

    const comparison = [
        { feature: "Privacy Score", starter: "Basic", pro: "Full Breakdown", enterprise: "Full Breakdown" },
        { feature: "App Monitoring", starter: "10 Apps", pro: "Unlimited", enterprise: "Unlimited" },
        { feature: "Behavioral Inference", starter: false, pro: true, enterprise: true },
        { feature: "Policy Analyzer", starter: "2 / month", pro: "Unlimited", enterprise: "Unlimited" },
        { feature: "DSAR Automation", starter: "Manual", pro: "Automated", enterprise: "Automated" },
        { feature: "Export Reports", starter: false, pro: true, enterprise: true },
        { feature: "API Access", starter: false, pro: false, enterprise: true },
        { feature: "Org Dashboard", starter: false, pro: false, enterprise: true },
    ];

    return (
        <section id="pricing" className="py-24 bg-brand-bg relative overflow-hidden border-t border-white/5 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-white mb-4 tracking-tight">Transparent Pricing for <span className="text-brand-accent">Privacy Intelligence.</span></h2>
                    <p className="text-brand-text-secondary text-lg max-w-2xl mx-auto">
                        Choose a plan that fits your privacy needs — from individual awareness to enterprise compliance.
                    </p>
                </motion.div>

                <div className="grid md:grid-cols-3 gap-8 mb-24">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.name}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            className={`p-8 rounded-brand bg-brand-card/20 backdrop-blur-md border transition-all flex flex-col h-full ${plan.highlighted ? "border-brand-accent/40 shadow-[0_0_30px_rgba(56,189,248,0.1)] relative scale-105" : "border-white/5"
                                }`}
                        >
                            {plan.tag && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-brand-accent text-[#0f1115] text-[10px] font-bold uppercase tracking-widest">
                                    {plan.tag}
                                </div>
                            )}

                            <div className="mb-8">
                                <h3 className="text-white mb-2">{plan.name}</h3>
                                <div className="flex items-baseline gap-1 mb-4">
                                    <span className="text-4xl font-bold text-white tracking-tight">{plan.price}</span>
                                    {plan.period && <span className="text-brand-text-secondary text-sm">{plan.period}</span>}
                                </div>
                                <p className="text-brand-text-secondary text-sm leading-relaxed">{plan.description}</p>
                            </div>

                            <ul className="space-y-4 mb-10 flex-1">
                                {plan.features.map(feat => (
                                    <li key={feat} className="flex items-start gap-3 text-sm text-brand-text-secondary">
                                        <Check className="w-4 h-4 text-brand-accent shrink-0 mt-0.5" />
                                        {feat}
                                    </li>
                                ))}
                            </ul>

                            <button className={`w-full py-4 rounded-button font-bold transition-all active:scale-95 ${plan.highlighted ? "bg-brand-accent text-brand-bg hover:bg-brand-accent/90 shadow-lg shadow-brand-accent/10" : "text-white border border-white/10 hover:bg-white/5"
                                }`}>
                                {plan.cta}
                            </button>
                        </motion.div>
                    ))}
                </div>

                {/* Comparison Table */}
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1 }}
                    className="hidden md:block overflow-hidden rounded-2xl border border-white/5 bg-white/[0.01]"
                >
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/5">
                                <th className="p-6 text-sm font-semibold text-white">Feature</th>
                                <th className="p-6 text-sm font-semibold text-white">Starter</th>
                                <th className="p-6 text-sm font-semibold text-brand-accent">Pro</th>
                                <th className="p-6 text-sm font-semibold text-white">Enterprise</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comparison.map((row, i) => (
                                <tr key={row.feature} className={`border-b border-white/5 hover:bg-white/[0.02] transition-colors ${i === comparison.length - 1 ? "border-0" : ""}`}>
                                    <td className="p-6 text-sm text-white font-medium">{row.feature}</td>
                                    <td className="p-6 text-sm text-brand-text-secondary">
                                        {typeof row.starter === "boolean" ? (row.starter ? <Check className="w-4 h-4 text-brand-accent" /> : <X className="w-4 h-4 text-white/10" />) : row.starter}
                                    </td>
                                    <td className="p-6 text-sm text-brand-text-secondary bg-brand-accent/[0.02]">
                                        {typeof row.pro === "boolean" ? (row.pro ? <Check className="w-4 h-4 text-brand-accent" /> : <X className="w-4 h-4 text-white/10" />) : row.pro}
                                    </td>
                                    <td className="p-6 text-sm text-brand-text-secondary">
                                        {typeof row.enterprise === "boolean" ? (row.enterprise ? <Check className="w-4 h-4 text-brand-accent" /> : <X className="w-4 h-4 text-white/10" />) : row.enterprise}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </motion.div>

                {/* Pricing Disclosure */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="mt-16 text-center"
                >
                    <h4 className="text-white mb-4">No Data Selling. Ever.</h4>
                    <p className="text-sm text-brand-text-secondary max-w-xl mx-auto leading-relaxed">
                        All plans operate under the same privacy-first architecture. CivisGuard does not monetize user data.
                    </p>
                </motion.div>
            </div>
        </section>
    );
};
