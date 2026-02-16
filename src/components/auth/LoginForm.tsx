"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Mail, Lock, Eye, EyeOff, Check, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { login } from "@/app/actions/auth/login";
import { cn } from "@/lib/utils";

const loginSchema = z.object({
    email: z.string().email("Please enter a valid email address"),
    password: z.string().min(1, "Password is required"),
    rememberMe: z.boolean().default(false),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const callbackUrl = searchParams.get("callbackUrl") || "/dashboard";
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<LoginFormData>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
            rememberMe: false,
        },
    });

    const onSubmit = async (data: LoginFormData) => {
        setIsLoading(true);
        setError(null);

        try {
            const result = await login(data);

            if (result?.error) {
                setError(result.error);
                if (result.error.includes("MFA")) {
                    // Handle MFA redirect if implemented
                    // router.push("/auth/mfa-challenge");
                }
            } else {
                // Successful login
                router.push(callbackUrl);
                router.refresh();
            }
        } catch (err) {
            setError("Something went wrong. Please try again.");
            console.error("Login error:", err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        try {
            await signIn("google", { callbackUrl });
        } catch (error) {
            console.error("Google login error:", error);
            setError("Failed to connect with Google.");
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Google Login */}
            <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-3 bg-white text-gray-900 font-medium px-4 py-3 rounded-xl hover:bg-gray-100 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                    <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path
                            fill="#EA4335"
                            d="M24 12.276c0-.887-.082-1.662-.226-2.453H12.24v4.64h6.602c-.285 1.53-.718 2.828-1.523 3.905l2.457 1.906c1.442-1.328 2.224-3.29 2.224-5.998"
                        />
                        <path
                            fill="#34A853"
                            d="M12.24 24c3.24 0 5.957-1.074 7.942-2.906l-2.457-1.906c-1.074.723-2.453 1.145-4.145 1.145-3.195 0-5.903-2.156-6.867-5.066L3.43 17.51c1.93 3.84 5.906 6.49 10.51 6.49"
                        />
                        <path
                            fill="#FBBC05"
                            d="M5.373 15.268c-.246-.723-.387-1.492-.387-2.268s.14-2.268.387-3.002L2.73 7.74C1.988 9.223 1.576 10.887 1.576 12.576s.412 3.352 1.154 4.836l2.643-2.144"
                        />
                        <path
                            fill="#4285F4"
                            d="M12.24 4.77c1.762 0 3.344.605 4.586 1.793l3.438-3.438C17.95 1.168 15.24 0 12.24 0 7.633 0 3.656 2.65 1.726 6.49l3.356 2.27c.965-2.91 3.672-5.066 6.867-5.066"
                        />
                    </svg>
                )}
                Continue with Google
            </button>

            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-[#0A0A0B] px-2 text-gray-500">or sign in with email</span>
                </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                    <label className="text-sm font-medium text-gray-300 ml-1">Email</label>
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

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-300 ml-1">Password</label>
                        <Link
                            href="/auth/forgot-password"
                            className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                        >
                            Forgot Password?
                        </Link>
                    </div>
                    <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input
                            {...register("password")}
                            type={showPassword ? "text" : "password"}
                            placeholder="Enter your password"
                            className={cn(
                                "w-full bg-white/[0.03] border border-white/10 rounded-xl pl-12 pr-12 py-3 text-white placeholder:text-gray-600 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 transition-all",
                                errors.password && "border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20"
                            )}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                        >
                            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                    </div>
                    {errors.password && <p className="text-xs text-red-400 ml-1">{errors.password.message}</p>}
                </div>

                <div className="flex items-center gap-2">
                    <input
                        {...register("rememberMe")}
                        type="checkbox"
                        id="rememberMe"
                        className="w-4 h-4 rounded border-white/10 bg-white/[0.03] text-blue-500 focus:ring-blue-500/20 focus:ring-offset-0"
                    />
                    <label htmlFor="rememberMe" className="text-sm text-gray-400 select-none cursor-pointer">
                        Keep me signed in on this device
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-medium px-4 py-3 rounded-xl hover:shadow-lg hover:shadow-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading && <Loader2 className="w-5 h-5 animate-spin" />}
                    Sign In
                </button>
            </form>

            <div className="text-center">
                <Link
                    href="/signup"
                    className="text-sm text-gray-400 hover:text-white transition-colors"
                >
                    Don't have an account? <span className="text-blue-400 hover:text-blue-300">Create Account</span>
                </Link>
            </div>
        </div>
    );
}
