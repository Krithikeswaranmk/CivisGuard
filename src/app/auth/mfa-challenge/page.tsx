"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, ShieldCheck, KeyRound, AlertCircle, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { verifyMfa } from "@/app/actions/auth/mfa";
import { cn } from "@/lib/utils";

const mfaSchema = z.object({
    code: z.string().min(6, "Code must be 6 digits"),
});

export default function MfaChallengePage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [useBackupCode, setUseBackupCode] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<{ code: string }>({
        resolver: zodResolver(mfaSchema),
    });

    const onSubmit = async (data: { code: string }) => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await verifyMfa(data.code, useBackupCode);

            if (result?.error) {
                setError(result.error);
            } else {
                // Success - Redirect to dashboard
                // verifyMfa action should have created session via signIn
                router.push("/dashboard");
                router.refresh();
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-[#0A0A0B] items-center justify-center p-6">
            {/* Background Pattern */}
            <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-blue-500/5 rounded-full blur-[120px]" />
            </div>

            <div className="w-full max-w-md bg-[#18181B] p-8 rounded-2xl border border-white/5 shadow-2xl relative z-10">
                <div className="text-center mb-8 space-y-2">
                    <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-400">
                        <ShieldCheck className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl font-bold text-white">Security Verification</h1>
                    <p className="text-gray-400 text-sm">
                        Enter the 6-digit code from your authenticator app to continue.
                    </p>
                </div>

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
                        <label className="text-sm font-medium text-gray-300 ml-1">
                            {useBackupCode ? "Backup Recovery Code" : "Authenticator Code"}
                        </label>
                        <div className="relative">
                            <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <input
                                {...register("code")}
                                type="text"
                                maxLength={useBackupCode ? undefined : 6}
                                placeholder={useBackupCode ? "Enter recovery code" : "000000"}
                                className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-12 pr-4 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all font-mono tracking-widest text-lg"
                            />
                        </div>
                        {errors.code && <p className="text-xs text-red-400 ml-1">{errors.code.message}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-500 text-white font-medium px-4 py-3 rounded-xl hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Access"}
                        {!isLoading && <ArrowRight className="w-4 h-4" />}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        type="button"
                        onClick={() => {
                            setUseBackupCode(!useBackupCode);
                            setError(null);
                        }}
                        className="text-sm text-gray-400 hover:text-white transition-colors underline decoration-gray-700 underline-offset-4 hover:decoration-white"
                    >
                        {useBackupCode ? "Use Authenticator App" : "Use Recovery Code"}
                    </button>

                    <div className="mt-4 pt-4 border-t border-white/5">
                        <button
                            onClick={() => router.push("/login")}
                            className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                        >
                            Back to Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
