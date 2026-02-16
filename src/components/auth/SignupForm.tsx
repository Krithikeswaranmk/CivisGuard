"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { LegalModal } from "./LegalModal";
import { TurnstileCaptcha } from "./TurnstileCaptcha";
import { signup } from "@/app/actions/auth/signup";

const signupSchema = z.object({
    email: z.string().email("Please enter a valid RFC-compliant email"),
    password: z.string()
        .min(12, "Minimum 12 characters")
        .regex(/[A-Z]/, "One uppercase required")
        .regex(/[a-z]/, "One lowercase required")
        .regex(/[0-9]/, "One number required")
        .regex(/[^A-Za-z0-9]/, "One special character required"),
    confirmPassword: z.string(),
    legalConsent: z.boolean().refine(val => val === true, "Legal consent is required"),
}).refine(data => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"]
});

type SignupData = z.infer<typeof signupSchema>;

export const SignupForm = () => {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [isLegalModalOpen, setIsLegalModalOpen] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);
    const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
    const [submitMessage, setSubmitMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const { register, handleSubmit, watch, formState: { errors, isValid } } = useForm<SignupData>({
        resolver: zodResolver(signupSchema),
        mode: "onChange"
    });

    const password = watch("password", "");

    useEffect(() => {
        let score = 0;
        if (password.length >= 12) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        setPasswordStrength(score);
    }, [password]);

    const onSubmit = async (data: SignupData) => {
        console.log("=== FORM SUBMITTED ===");
        console.log("Email:", data.email);
        console.log("Has Turnstile:", !!turnstileToken);

        if (!turnstileToken) {
            setSubmitMessage({ type: "error", text: "Please wait for bot verification to complete." });
            return;
        }

        setIsLoading(true);
        setSubmitMessage(null);

        try {
            const result = await signup({
                email: data.email,
                password: data.password,
                turnstileToken: turnstileToken,
            });

            console.log("Server result:", result);

            if (result.error) {
                setSubmitMessage({ type: "error", text: result.error });
            } else {
                setSubmitMessage({ type: "success", text: result.message || "Account created!" });
                setTimeout(() => router.push(`/signup/verify?email=${encodeURIComponent(data.email)}`), 1500);
            }
        } catch (error) {
            console.error("Signup error:", error);
            setSubmitMessage({ type: "error", text: "Connection error. Please try again." });
        } finally {
            setIsLoading(false);
        }
    };

    const handleButtonClick = (e: React.MouseEvent) => {
        console.log("=== BUTTON CLICKED ===");
        console.log("Form valid:", isValid);
        console.log("Has turnstile:", !!turnstileToken);
        console.log("Errors:", errors);
    };

    return (
        <div className="space-y-6">
            <AnimatePresence mode="wait">
                {submitMessage && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className={cn(
                            "p-4 rounded-xl text-xs font-semibold flex items-center gap-3 border",
                            submitMessage.type === "success"
                                ? "bg-brand-accent/10 border-brand-accent/20 text-brand-accent"
                                : "bg-red-500/10 border-red-500/20 text-red-400"
                        )}
                    >
                        <ShieldAlert className="w-4 h-4" />
                        {submitMessage.text}
                    </motion.div>
                )}
            </AnimatePresence>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* Email */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-secondary uppercase tracking-widest pl-1">
                        Email Address
                    </label>
                    <input
                        {...register("email")}
                        type="email"
                        placeholder="name@company.com"
                        autoComplete="email"
                        className={cn(
                            "w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-accent/40 transition-all",
                            errors.email && "border-red-500/50"
                        )}
                    />
                    {errors.email && <p className="text-[10px] text-red-400 pl-1">{errors.email.message}</p>}
                </div>

                {/* Password */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-secondary uppercase tracking-widest pl-1">
                        Password
                    </label>
                    <div className="relative">
                        <input
                            {...register("password")}
                            type={showPassword ? "text" : "password"}
                            placeholder="Min. 12 characters"
                            autoComplete="new-password"
                            className={cn(
                                "w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 pr-12 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-accent/40 transition-all",
                                errors.password && "border-red-500/50"
                            )}
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {/* Password Strength Meter */}
                    <div className="flex gap-1.5 px-1 pt-1">
                        {[1, 2, 3, 4, 5].map((s) => (
                            <div
                                key={s}
                                className={cn(
                                    "h-1 flex-1 rounded-full bg-white/5 transition-all duration-500",
                                    passwordStrength >= s && (
                                        passwordStrength <= 2 ? "bg-red-500/60" :
                                            passwordStrength <= 4 ? "bg-yellow-500/60" : "bg-brand-accent"
                                    )
                                )}
                            />
                        ))}
                    </div>
                    {errors.password && <p className="text-[10px] text-red-400 pl-1">{errors.password.message}</p>}
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-brand-text-secondary uppercase tracking-widest pl-1">
                        Confirm Password
                    </label>
                    <input
                        {...register("confirmPassword")}
                        type="password"
                        placeholder="Repeat your password"
                        autoComplete="new-password"
                        className={cn(
                            "w-full bg-white/[0.03] border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/20 focus:outline-none focus:border-brand-accent/40 transition-all",
                            errors.confirmPassword && "border-red-500/50"
                        )}
                    />
                    {errors.confirmPassword && <p className="text-[10px] text-red-400 pl-1">{errors.confirmPassword.message}</p>}
                </div>

                {/* Legal Consent */}
                <div className="space-y-4 pt-2">
                    <label className="flex items-start gap-3 cursor-pointer group">
                        <div className="relative flex items-center mt-0.5">
                            <input
                                {...register("legalConsent")}
                                type="checkbox"
                                className="peer h-5 w-5 opacity-0 absolute cursor-pointer"
                            />
                            <div className="h-5 w-5 border border-white/10 rounded-md bg-white/[0.03] peer-checked:bg-brand-accent/20 peer-checked:border-brand-accent transition-all flex items-center justify-center">
                                <div className="h-2.5 w-2.5 bg-brand-accent rounded-[1px] opacity-0 peer-checked:opacity-100 transition-opacity" />
                            </div>
                        </div>
                        <span className="text-xs text-brand-text-secondary leading-relaxed">
                            I agree to the{" "}
                            <a href="#" className="text-white hover:text-brand-accent transition-colors">Terms of Service</a> and{" "}
                            <a href="#" className="text-white hover:text-brand-accent transition-colors">Privacy Policy</a>.
                        </span>
                    </label>

                    <button
                        type="button"
                        onClick={() => setIsLegalModalOpen(true)}
                        className="text-[10px] text-brand-accent/60 hover:text-brand-accent underline underline-offset-4 pl-8 transition-colors"
                    >
                        Plain Language Summary of Our Terms
                    </button>
                </div>

                <TurnstileCaptcha onVerify={(token) => {
                    console.log("Turnstile verified, token received");
                    setTurnstileToken(token);
                }} />

                {/* Submit */}
                <button
                    type="submit"
                    onClick={handleButtonClick}
                    className={cn(
                        "w-full py-4 rounded-button font-bold transition-all active:scale-[0.98] flex items-center justify-center gap-2",
                        isValid && !isLoading && turnstileToken
                            ? "bg-white text-brand-bg hover:bg-white/90 shadow-xl shadow-white/5"
                            : "bg-white/5 text-white/20 cursor-not-allowed border border-white/5"
                    )}
                >
                    {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        "Create Secure Account"
                    )}
                </button>
            </form>

            <LegalModal
                isOpen={isLegalModalOpen}
                onClose={() => setIsLegalModalOpen(false)}
            />
        </div>
    );
};
