"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export const FinalCTA = () => {
    return (
        <section className="py-32 relative overflow-hidden bg-brand-bg">
            <div className="max-w-4xl mx-auto px-6 text-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                >
                    <h2 className="text-white text-4xl md:text-5xl mb-8 tracking-tight">Take Control of Your Digital Footprint.</h2>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
                        <Link href="/signup" className="w-full sm:w-auto bg-white text-brand-bg px-10 py-4 rounded-button font-bold hover:bg-white/90 transition-all shadow-xl shadow-white/5 active:scale-95">
                            Create Your Account
                        </Link>
                        <Link href="/login" className="w-full sm:w-auto px-10 py-4 rounded-button font-semibold text-white border border-white/10 hover:bg-white/5 transition-all active:scale-95">
                            Login
                        </Link>
                    </div>
                    <p className="text-brand-text-secondary text-sm">
                        “Privacy scan available after secure account setup.”
                    </p>
                </motion.div>
            </div>

            {/* Decorative Bottom Gradient */}
            <div className="absolute bottom-0 left-0 right-0 h-96 bg-gradient-to-t from-brand-accent/[0.03] to-transparent pointer-events-none" />
        </section>
    );
};
