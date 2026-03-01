"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Lock, Fingerprint, Key, Eye, EyeOff, AlertTriangle } from "lucide-react";
import { startAuthentication } from "@simplewebauthn/browser";
import { useVault } from "@/lib/providers/VaultProvider";

export default function UnlockScreen({ metadata }: { metadata: any }) {
    const { unlock, setMasterKeyManually } = useVault();
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [enrollPrompt, setEnrollPrompt] = useState(false);

    const handleUnlock = async () => {
        if (!password) return;
        setLoading(true);
        setError("");
        try {
            await unlock(password, metadata.masterSalt);
            // On success, we could store its derivative for biometric "remember me"
            localStorage.setItem("vault_preview_key", password);

            // Check if user has biometrics, if not, offer to enroll
            const optionsRes = await fetch("/api/vault/webauthn/authenticate/options");
            const options = await optionsRes.json();
            if (options.allowCredentials?.length === 0) {
                setEnrollPrompt(true);
            }
        } catch (err: any) {
            setError("Incorrect master password. Access denied.");
        } finally {
            setLoading(false);
        }
    };

    const handleWebAuthn = async () => {
        setLoading(true);
        setError("");
        try {
            const optionsRes = await fetch("/api/vault/webauthn/authenticate/options");
            const options = await optionsRes.json();

            if (options.allowCredentials?.length === 0) {
                throw new Error("No biometrics registered for this account.");
            }

            const asseResp = await startAuthentication(options);

            const verifyRes = await fetch("/api/vault/webauthn/authenticate/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ response: asseResp }),
            });

            const verification = await verifyRes.json();

            if (verification.verified) {
                // In a real app, we'd retrieve the encrypted master key from storage 
                // and decrypt it using a key derived from the WebAuthn signature.
                // Here we use our "preview" storage for demonstration.
                const savedPassword = localStorage.getItem("vault_preview_key");
                if (savedPassword) {
                    await unlock(savedPassword, metadata.masterSalt);
                } else {
                    throw new Error("Biometric verified, but master key not found on this device. Please use password once.");
                }
            } else {
                throw new Error("Biometric verification failed.");
            }
        } catch (err: any) {
            setError(err.message || "Biometric unlock failed.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto py-20 px-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/5 border border-white/10 rounded-3xl p-10 backdrop-blur-3xl flex flex-col items-center relative overflow-hidden"
            >
                {/* Background Decoration */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent opacity-50" />

                <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center mb-8 border border-blue-500/20 shadow-[0_0_50px_rgba(37,99,235,0.15)] group">
                    <Lock className="w-10 h-10 text-blue-500 group-hover:scale-110 transition-transform duration-500" />
                </div>

                <h1 className="text-3xl font-black text-white mb-2 tracking-tighter uppercase">Vault Locked</h1>
                <p className="text-slate-500 text-xs mb-10 font-bold uppercase tracking-widest">L3 Security Protocol Active</p>

                <div className="w-full space-y-6">
                    <button
                        onClick={handleWebAuthn}
                        disabled={loading}
                        className="w-full py-5 bg-white/5 hover:bg-white/10 text-white font-black text-[10px] tracking-[0.2em] rounded-2xl border border-white/10 transition-all flex items-center justify-center gap-3 group active:scale-[0.98] disabled:opacity-50"
                    >
                        {loading ? (
                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <>
                                <Fingerprint className="w-5 h-5 text-blue-500 group-hover:scale-110 transition-transform" />
                                USE BIOMETRIC AUTH
                            </>
                        )}
                    </button>

                    <div className="relative flex items-center gap-4 py-4">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent to-white/5" />
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Standard Entry</span>
                        <div className="flex-1 h-px bg-gradient-to-l from-transparent to-white/5" />
                    </div>

                    <div className="space-y-4">
                        <div className="relative group">
                            <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                                className="w-full bg-slate-900/50 border border-white/10 rounded-2xl py-5 pl-12 pr-12 text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-all duration-300 font-mono"
                                placeholder="ENT_MASTER_KEY"
                            />
                            <button
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>

                        {error && (
                            <motion.div
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center gap-3 text-red-500 text-[10px] font-bold uppercase tracking-wider"
                            >
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                {error}
                            </motion.div>
                        )}

                        <button
                            onClick={handleUnlock}
                            disabled={loading || !password}
                            className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:opacity-30 disabled:grayscale text-white font-black text-xs tracking-widest rounded-2xl transition-all shadow-[0_10px_30px_rgba(37,99,235,0.2)] flex items-center justify-center gap-2 group active:scale-[0.98]"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                "ACCESS SECURE VAULT"
                            )}
                        </button>
                    </div>
                </div>

                <button className="mt-12 text-[10px] font-black text-slate-600 hover:text-red-500 uppercase tracking-[0.3em] transition-all duration-300 hover:tracking-[0.4em]">
                    EMERGENCY_DATA_WIPE
                </button>
            </motion.div>

            {/* Enrollment Modal Overlay */}
            {enrollPrompt && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#020617]/95 backdrop-blur-2xl">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-md w-full bg-slate-900 border border-blue-500/30 rounded-[40px] p-10 text-center shadow-[0_0_100px_rgba(37,99,235,0.2)]"
                    >
                        <div className="w-20 h-20 bg-blue-600/20 rounded-full flex items-center justify-center mb-8 border border-blue-500/30 mx-auto">
                            <Fingerprint className="w-10 h-10 text-blue-500" />
                        </div>
                        <h2 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase">Biometric Link</h2>
                        <p className="text-slate-400 text-sm mb-10 leading-relaxed uppercase tracking-tight">
                            Vault unlocked successfully. Would you like to link biometrics (Windows Hello / Touch ID) for faster future access?
                        </p>
                        <div className="space-y-4">
                            <button
                                onClick={async () => {
                                    setLoading(true);
                                    try {
                                        const optionsRes = await fetch("/api/vault/webauthn/register/options");
                                        const options = await optionsRes.json();
                                        const { startRegistration } = await import("@simplewebauthn/browser");
                                        const attResp = await startRegistration(options);
                                        await fetch("/api/vault/webauthn/register/verify", {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ response: attResp }),
                                        });
                                        // Refresh metadata and proceed
                                        window.location.reload();
                                    } catch (e) {
                                        setError("Enrollment failed. Proceeding with password only.");
                                        setEnrollPrompt(false);
                                    } finally {
                                        setLoading(false);
                                    }
                                }}
                                className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs tracking-[0.2em] rounded-2xl transition-all shadow-lg uppercase"
                            >
                                {loading ? "Communicating..." : "Link My Identity"}
                            </button>
                            <button
                                onClick={() => window.location.reload()}
                                className="w-full py-2 text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors"
                            >
                                Use Password Only
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
