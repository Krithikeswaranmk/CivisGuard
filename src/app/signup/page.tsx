"use client";

import { motion } from "framer-motion";
import { Shield, Lock, ShieldCheck, UserMinus } from "lucide-react";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { SignupForm } from "@/components/auth/SignupForm";
import Link from "next/link";

export default function SignupPage() {
    const trustPoints = [
        { icon: Lock, text: "End-to-end encrypted sessions" },
        { icon: ShieldCheck, text: "No selling or sharing of user data" },
        { icon: UserMinus, text: "You can permanently delete your data at any time" },
    ];

    return (
        <main className="min-h-screen bg-brand-bg flex flex-col md:flex-row items-stretch selection:bg-brand-accent/30 selection:text-white">
            {/* Left Panel: Trust Reinforcement */}
            <div className="relative hidden md:flex md:w-[45%] lg:w-[40%] flex-col justify-center px-12 lg:px-20 overflow-hidden border-r border-white/5">
                {/* Subtle Background Animation */}
                <motion.div
                    animate={{
                        opacity: [0.05, 0.1, 0.05],
                        scale: [1, 1.1, 1],
                    }}
                    transition={{
                        duration: 20,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="absolute inset-0 bg-gradient-to-br from-brand-accent/20 via-transparent to-transparent pointer-events-none"
                />

                <div className="relative z-10 max-w-sm">
                    <Link href="/" className="inline-flex items-center gap-2 group mb-12">
                        <div className="w-8 h-8 rounded-lg bg-brand-accent/10 flex items-center justify-center border border-brand-accent/20 group-hover:scale-110 transition-all border-brand-accent/40 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
                            <Shield className="w-4 h-4 text-brand-accent" />
                        </div>
                        <span className="text-lg font-bold text-white tracking-tight">Civis<span className="text-brand-accent">Guard</span></span>
                    </Link>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <h1 className="text-4xl text-white mb-6 leading-tight">Create Your CivisGuard Account</h1>
                        <p className="text-brand-text-secondary text-lg mb-10 leading-relaxed">
                            Secure account setup takes less than a minute. We only collect the minimum information required to protect and power your privacy scan.
                        </p>

                        <div className="space-y-6 mb-12">
                            {trustPoints.map((point, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.4 + i * 0.1 }}
                                    className="flex items-center gap-4 text-brand-text-secondary"
                                >
                                    <div className="p-2 rounded-lg bg-white/5 text-brand-accent/60">
                                        <point.icon className="w-5 h-5" />
                                    </div>
                                    <span className="text-sm font-medium">{point.text}</span>
                                </motion.div>
                            ))}
                        </div>

                        <p className="text-xs text-brand-text-secondary/60 leading-relaxed">
                            We never access private messages, photos, contacts, or personal files.
                        </p>
                    </motion.div>
                </div>

                {/* Security Illustration Pattern */}
                <div className="absolute bottom-[-10%] left-[-10%] opacity-[0.03] pointer-events-none scale-150">
                    <Shield size={400} className="text-brand-accent" />
                </div>
            </div>

            {/* Right Panel: Form Card */}
            <div className="flex-1 flex flex-col justify-center items-center p-6 md:p-12 lg:p-20 relative">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-[420px]"
                >
                    {/* Header for Mobile */}
                    <div className="md:hidden flex flex-col items-center mb-10 text-center">
                        <Link href="/" className="inline-flex items-center gap-2 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center border border-brand-accent/40">
                                <Shield className="w-5 h-5 text-brand-accent" />
                            </div>
                            <span className="text-xl font-bold text-white tracking-tight">CivisGuard</span>
                        </Link>
                        <h2 className="text-2xl text-white">Create Account</h2>
                    </div>

                    <div className="bg-brand-card/20 backdrop-blur-md border border-white/5 rounded-[24px] p-8 md:p-10 shadow-2xl">
                        <div className="space-y-8">
                            <GoogleButton />

                            <div className="relative">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-white/10" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase tracking-widest">
                                    <span className="bg-[#121418] px-4 text-brand-text-secondary/40 font-semibold">
                                        or create with email
                                    </span>
                                </div>
                            </div>

                            <SignupForm />
                        </div>
                    </div>

                    <p className="text-center mt-8 text-sm text-brand-text-secondary">
                        Already have an account?{" "}
                        <Link href="/login" className="text-white hover:text-brand-accent transition-colors font-semibold">
                            Log in
                        </Link>
                    </p>
                </motion.div>
            </div>
        </main>
    );
}
