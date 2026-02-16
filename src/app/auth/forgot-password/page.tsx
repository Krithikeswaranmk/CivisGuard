"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Mail, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { requestPasswordReset } from "@/app/actions/auth/forgot-password";
import { cn } from "@/lib/utils";

const forgotSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
});

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<{ email: string }>({
        resolver: zodResolver(forgotSchema),
    });

    const onSubmit = async (data: { email: string }) => {
        setIsLoading(true);
        setError(null);
        setSuccess(false);

        try {
            const result = await requestPasswordReset(data.email);
            // Always show success to prevent enumeration
            setSuccess(true);
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#0A0A0B] items-center justify-center p-6">
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-w-md bg-[#18181B] p-8 rounded-2xl border border-white/5 shadow-2xl relative z-10">
                <div className="text-center mb-8 space-y-2">
                    <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-400">
                        <Mail className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Forgot Password?</h1>
                    <p className="text-gray-400 text-sm">
                        Enter your email address and we'll send you a link to reset your password.
                    </p>
                </div>

                {success ? (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-green-500/10 border border-green-500/20 rounded-xl p-6 text-center space-y-4"
                    >
                        <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto" />
                        <h3 className="text-white font-medium">Check your email</h3>
                        <p className="text-sm text-green-200/80">
                            If an account exists with that email, we've sent password reset instructions.
                        </p>
                        <Link
                            href="/login"
                            className="inline-flex items-center text-sm text-green-400 hover:text-green-300 transition-colors mt-2"
                        >
                            Back to Login <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                    </motion.div>
                ) : (
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-3"
                                >
                                    <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                                    <p className="text-sm text-red-200">{error}</p>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300 ml-1">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <input
                                    {...register("email")}
                                    type="email"
                                    placeholder="name@example.com"
                                    className={cn(
                                        "w-full bg-white/[0.03] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all",
                                        errors.email && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                                    )}
                                />
                            </div>
                            {errors.email && <p className="text-xs text-red-400 ml-1">{errors.email.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-blue-500 text-white font-medium px-4 py-3 rounded-xl hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Send Reset Link"}
                        </button>
                    </form>
                )}

                {!success && (
                    <div className="mt-6 text-center">
                        <Link
                            href="/login"
                            className="text-sm text-gray-500 hover:text-gray-300 transition-colors"
                        >
                            Back to Login
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
