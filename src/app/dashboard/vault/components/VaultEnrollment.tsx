"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Lock, Key, Eye, EyeOff, CheckCircle2, AlertTriangle, ArrowRight, Fingerprint } from "lucide-react";
import { startRegistration } from "@simplewebauthn/browser";
import { VaultCrypto } from "@/lib/vault/crypto";
import { useVault } from "@/lib/providers/VaultProvider";

export default function VaultEnrollment({ onComplete }: { onComplete: (metadata: any) => void }) {
    const { setMasterKeyManually } = useVault();
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [step, setStep] = useState(1); // 1: Info, 2: Choose Password, 3: Biometric, 4: Success
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const validateStrongPassword = (pw: string) => {
        const minLength = 12;
        const hasUpper = /[A-Z]/.test(pw);
        const hasLower = /[a-z]/.test(pw);
        const hasNumber = /[0-9]/.test(pw);
        const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pw);

        if (pw.length < minLength) return "Password must be at least 12 characters.";
        if (!hasUpper) return "Password must contain at least one uppercase letter.";
        if (!hasLower) return "Password must contain at least one lowercase letter.";
        if (!hasNumber) return "Password must contain at least one number.";
        if (!hasSpecial) return "Password must contain at least one special character.";
        return null;
    };

    const handleInitialize = async () => {
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        const passwordError = validateStrongPassword(password);
        if (passwordError) {
            setError(passwordError);
            return;
        }

        setLoading(true);
        setError("");

        try {
            const salt = VaultCrypto.generateSalt();
            const mKey = await VaultCrypto.deriveMasterKey(password, salt);

            // Save metadata to server
            const res = await fetch("/api/vault/metadata", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    masterSalt: salt,
                    autoLockDelay: 300,
                }),
            });

            if (!res.ok) throw new Error("Failed to save vault metadata");

            const metadata = await res.json();

            // Set master key in memory
            setMasterKeyManually(mKey);

            setStep(3); // Go to Biometric setup
        } catch (err: any) {
            setError(err.message || "Initialization failed");
        } finally {
            setLoading(false);
        }
    };

    const handleWebAuthnEnrollment = async () => {
        setLoading(true);
        setError("");
        try {
            const optionsRes = await fetch("/api/vault/webauthn/register/options");
            const options = await optionsRes.json();

            // WebAuthn library handles the heavy lifting
            const attResp = await startRegistration(options);

            const verifyRes = await fetch("/api/vault/webauthn/register/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ response: attResp }),
            });

            const verification = await verifyRes.json();

            if (verification.verified) {
                setStep(4);
                setTimeout(() => onComplete({}), 2000);
            } else {
                throw new Error("Verification failed");
            }
        } catch (err: any) {
            setError("Biometric enrollment failed. You can still use your master password.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-xl mx-auto py-12 px-6">
            <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.div
                        key="step1"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl"
                    >
                        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(37,99,235,0.4)]">
                            <ShieldCheck className="w-8 h-8 text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-white mb-4 tracking-tighter">INITIALIZE VAULT</h1>
                        <p className="text-slate-400 leading-relaxed mb-8">
                            Welcome to the zero-knowledge security zone. Your vault uses
                            <span className="text-blue-400 font-bold mx-1">Argon2id</span>
                            key derivation and <span className="text-blue-400 font-bold mx-1">AES-256-GCM</span> encryption.
                            We never see your password. If you lose it, we cannot recover your data.
                        </p>

                        <div className="space-y-4 mb-8">
                            {[
                                "Zero-Knowledge Architecture",
                                "Policy-Aware Risk Scoring",
                                "Biometric Face/Touch Unlock",
                                "Breach Monitoring Engine"
                            ].map((feature, i) => (
                                <div key={i} className="flex items-center gap-3 text-sm text-slate-300">
                                    <CheckCircle2 className="w-5 h-5 text-blue-500" />
                                    {feature}
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={() => setStep(2)}
                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 group"
                        >
                            START INITIALIZATION
                            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div
                        key="step2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl"
                    >
                        <h2 className="text-2xl font-black text-white mb-6 tracking-tighter uppercase">Set Master Password</h2>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Master Password</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                                        placeholder="••••••••••••"
                                    />
                                    <button
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Confirm Password</label>
                                <div className="relative">
                                    <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-4 pl-12 pr-12 text-white focus:outline-none focus:border-blue-500/50 transition-colors"
                                        placeholder="••••••••••••"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-400 text-sm">
                                    <AlertTriangle className="w-5 h-5 shrink-0" />
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleInitialize}
                                disabled={loading}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-not-allowed text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    "INITIALIZE VAULT"
                                )}
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div
                        key="step3"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl text-center"
                    >
                        <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/30 mx-auto">
                            <Fingerprint className="w-8 h-8 text-blue-500" />
                        </div>
                        <h2 className="text-2xl font-black text-white mb-4 tracking-tighter uppercase">Biometric Link</h2>
                        <p className="text-slate-400 mb-8 max-w-sm mx-auto">
                            Would you like to enable Face ID or Touch ID for seamless vault access?
                            This adds an extra layer of biometric security.
                        </p>

                        <div className="space-y-4">
                            <button
                                onClick={handleWebAuthnEnrollment}
                                disabled={loading}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 group"
                            >
                                {loading ? (
                                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>
                                        <Fingerprint className="w-5 h-5" />
                                        ENABLE BIOMETRIC UNLOCK
                                    </>
                                )}
                            </button>
                            <button
                                onClick={() => {
                                    setStep(4);
                                    setTimeout(() => onComplete({}), 2000);
                                }}
                                className="w-full py-3 text-slate-500 font-bold text-xs uppercase tracking-widest hover:text-white transition-colors"
                            >
                                SKIP FOR NOW
                            </button>
                        </div>

                        {error && (
                            <div className="mt-6 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-center gap-3 text-yellow-400 text-xs">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                {error}
                            </div>
                        )}
                    </motion.div>
                )}

                {step === 4 && (
                    <motion.div
                        key="step4"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-white/5 border border-white/10 rounded-3xl p-12 backdrop-blur-xl flex flex-col items-center text-center"
                    >
                        <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6 border border-green-500/30">
                            <CheckCircle2 className="w-10 h-10 text-green-500" />
                        </div>
                        <h2 className="text-3xl font-black text-white mb-2 tracking-tighter">SECURED</h2>
                        <p className="text-slate-400">Vault initialized. Entering control center...</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
