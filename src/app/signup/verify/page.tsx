"use client";

import { useState, Suspense } from "react";
import { motion } from "framer-motion";
import { Mail, ArrowRight, ShieldCheck, Loader2 } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { resendVerificationEmail } from "@/app/actions/auth/resend-verification";

function VerifyEmailContent() {
    const searchParams = useSearchParams();
    const email = searchParams.get("email");
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

    const handleResend = async () => {
        if (!email) {
            setMessage({ type: 'error', text: "Email address not found. Please try logging in." });
            return;
        }

        setIsLoading(true);
        setMessage(null);

        try {
            const result = await resendVerificationEmail(email);
            if (result.error) {
                setMessage({ type: 'error', text: result.error });
            } else {
                setMessage({ type: 'success', text: result.message || "Verification link sent!" });
            }
        } catch (error) {
            setMessage({ type: 'error', text: "Failed to send. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-brand-card/20 backdrop-blur-md border border-white/5 rounded-[24px] p-8 md:p-12 text-center shadow-2xl"
        >
            <div className="w-16 h-16 rounded-2xl bg-brand-accent/10 flex items-center justify-center border border-brand-accent/20 mx-auto mb-8 shadow-[0_0_20px_rgba(56,189,248,0.1)]">
                <Mail className="w-8 h-8 text-brand-accent" />
            </div>

            <h1 className="text-2xl text-white mb-4">Verify Your Email</h1>
            <p className="text-brand-text-secondary mb-8 leading-relaxed">
                We’ve sent a secure verification link to <span className="text-white font-medium">{email || "your email"}</span>. Please click the link to confirm your account and continue your setup.
            </p>

            {/* Status Message */}
            {message && (
                <div className={`mb-6 p-3 rounded-lg text-sm font-medium ${message.type === 'success' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                    {message.text}
                </div>
            )}

            <div className="space-y-4">
                <button
                    onClick={handleResend}
                    disabled={isLoading || !email}
                    className="w-full py-4 bg-white text-brand-bg rounded-button font-bold hover:bg-white/90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Resend Verification Link"}
                </button>

                <Link
                    href="/login"
                    className="flex items-center justify-center gap-2 text-sm text-brand-text-secondary hover:text-white transition-colors py-2"
                >
                    Back to Login <ArrowRight className="w-4 h-4" />
                </Link>
            </div>

            <div className="mt-12 pt-8 border-t border-white/5 flex items-center justify-center gap-2 text-[10px] text-brand-text-secondary/40 uppercase tracking-widest font-semibold">
                <ShieldCheck className="w-3 h-3" />
                Production-Grade Security
            </div>
        </motion.div>
    );
}

export default function VerifyEmailPage() {
    return (
        <main className="min-h-screen bg-brand-bg flex items-center justify-center p-6 selection:bg-brand-accent/30">
            <Suspense fallback={<div className="text-white">Loading...</div>}>
                <VerifyEmailContent />
            </Suspense>
        </main>
    );
}
