"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

export const Hero = () => {
    return (
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden">
            {/* Background Gradient Animation */}
            <motion.div
                animate={{
                    opacity: [0.2, 0.4, 0.2],
                    scale: [1, 1.05, 1],
                }}
                transition={{
                    duration: 15,
                    repeat: Infinity,
                    ease: "linear",
                }}
                className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] hero-gradient rounded-full pointer-events-none"
            />

            <div className="relative z-10 max-w-7xl mx-auto px-6 text-center">
                {/* Trust Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-accent/10 border border-brand-accent/20 text-brand-accent text-xs font-semibold mb-8"
                >
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-accent"></span>
                    </span>
                    Privacy-First Intelligence Platform
                </motion.div>

                {/* Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1 }}
                    className="text-white mb-6 max-w-4xl mx-auto"
                >
                    See What Your Digital Footprint Says About You.
                </motion.h1>

                {/* Subheadline */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="text-brand-text-secondary text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
                >
                    CivisGuard analyzes app permissions, legal policies, and publicly observable signals to show how your digital presence may be interpreted — without exposing or selling your data.
                </motion.p>

                {/* CTAs */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-4"
                >
                    <Link href="/signup" className="w-full sm:w-auto bg-white text-brand-bg px-8 py-3 rounded-button font-bold flex items-center justify-center gap-2 hover:bg-white/90 transition-all shadow-xl shadow-white/5 group active:scale-95">
                        Create Your Account
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                    </Link>
                    <Link href="#how-it-works" className="w-full sm:w-auto px-8 py-3 rounded-button font-semibold text-white border border-white/10 hover:bg-white/5 transition-all active:scale-95">
                        See How It Works
                    </Link>
                </motion.div>

                {/* Subtext */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.8 }}
                    className="text-xs text-brand-text-secondary mb-16"
                >
                    Privacy scan available after secure login.
                </motion.p>

                {/* Trust Microtext */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                    className="max-w-xl mx-auto p-4 rounded-xl border border-white/5 bg-white/[0.02] backdrop-blur-sm"
                >
                    <p className="text-sm text-brand-text-secondary">
                        <span className="text-brand-accent font-semibold">CivisGuard operates under privacy-by-design principles.</span> We never access private messages, photos, or personal files.
                    </p>
                </motion.div>
            </div>
        </section>
    );
};
