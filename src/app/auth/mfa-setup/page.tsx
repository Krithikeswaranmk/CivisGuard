"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Smartphone, Key, Download, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { generateMFASecret, verifyAndEnableMFA } from "@/app/actions/auth/mfa";
import { cn } from "@/lib/utils";

export default function MFASetupPage() {
    const [step, setStep] = useState<"intro" | "qr" | "verify" | "recovery">("intro");
    const [qrData, setQrData] = useState<{ secret: string; qrCodeUrl: string } | null>(null);
    const [code, setCode] = useState("");
    const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const startSetup = async () => {
        setIsLoading(true);
        try {
            const data = await generateMFASecret();
            setQrData(data);
            setStep("qr");
        } catch (e) {
            setError("Failed to initialize MFA. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerify = async () => {
        if (code.length !== 6) return;
        setIsLoading(true);
        setError(null);
        try {
            const result = await verifyAndEnableMFA(code, qrData!.secret);
            if (result.error) {
                setError(result.error);
            } else {
                setRecoveryCodes(result.recoveryCodes!);
                setStep("recovery");
            }
        } catch (e) {
            setError("Verification failed.");
        } finally {
            setIsLoading(false);
        }
    };

    const downloadRecoveryCodes = () => {
        const content = `CIVISGUARD RECOVERY CODES\nGenerated: ${new Date().toISOString()}\n\n${recoveryCodes.join("\n")}\n\nKeep these codes safe. They are the only way to access your account if you lose your MFA device.`;
        const blob = new Blob([content], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "civisguard-recovery-codes.txt";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <main className="min-h-screen bg-brand-bg flex items-center justify-center p-6 selection:bg-brand-accent/30">
            <div className="w-full max-w-md bg-brand-card/20 backdrop-blur-md border border-white/5 rounded-[32px] overflow-hidden shadow-2xl">
                <div className="p-8 md:p-10">
                    <AnimatePresence mode="wait">
                        {/* Step 1: Intro */}
                        {step === "intro" && (
                            <motion.div
                                key="intro"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-brand-accent/10 flex items-center justify-center border border-brand-accent/20 mx-auto mb-8">
                                    <Smartphone className="w-8 h-8 text-brand-accent" />
                                </div>
                                <h1 className="text-2xl text-white mb-4">Secure Your Account</h1>
                                <p className="text-brand-text-secondary mb-8 leading-relaxed">
                                    CivisGuard requires Multi-Factor Authentication (MFA) to protect your privacy intelligence data. Setup takes 30 seconds.
                                </p>
                                <button
                                    onClick={startSetup}
                                    disabled={isLoading}
                                    className="w-full py-4 bg-white text-brand-bg rounded-button font-bold hover:bg-white/90 transition-all flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Start MFA Setup"}
                                </button>
                            </motion.div>
                        )}

                        {/* Step 2: QR Code */}
                        {step === "qr" && qrData && (
                            <motion.div
                                key="qr"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center"
                            >
                                <h2 className="text-xl text-white mb-6">Scan QR Code</h2>
                                <div className="bg-white p-4 rounded-3xl inline-block mb-8 shadow-xl shadow-brand-accent/5">
                                    <img src={qrData.qrCodeUrl} alt="MFA QR Code" className="w-48 h-48" />
                                </div>
                                <p className="text-sm text-brand-text-secondary mb-8 leading-relaxed">
                                    Open your authenticator app (Google Authenticator, Authy, etc.) and scan this code.
                                </p>
                                <div className="bg-white/5 rounded-xl p-4 mb-8 text-left border border-white/5">
                                    <p className="text-[10px] uppercase tracking-widest text-brand-text-secondary/60 font-bold mb-2">Manual Entry Code</p>
                                    <code className="text-brand-accent font-mono text-sm break-all">{qrData.secret}</code>
                                </div>
                                <button
                                    onClick={() => setStep("verify")}
                                    className="w-full py-4 bg-white text-brand-bg rounded-button font-bold hover:bg-white/90 transition-all"
                                >
                                    I've Scanned It
                                </button>
                            </motion.div>
                        )}

                        {/* Step 3: Verify */}
                        {step === "verify" && (
                            <motion.div
                                key="verify"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center"
                            >
                                <h2 className="text-xl text-white mb-6">Verify Connection</h2>
                                <p className="text-sm text-brand-text-secondary mb-10">
                                    Enter the 6-digit code currently shown in your authenticator app.
                                </p>

                                <div className="mb-8">
                                    <input
                                        type="text"
                                        maxLength={6}
                                        value={code}
                                        onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
                                        placeholder="000000"
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-5 text-center text-4xl tracking-[0.5em] text-white focus:outline-none focus:border-brand-accent transition-all font-mono"
                                    />
                                    {error && (
                                        <div className="mt-4 flex items-center justify-center gap-2 text-red-400 text-xs">
                                            <AlertCircle className="w-4 h-4" />
                                            {error}
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={handleVerify}
                                    disabled={code.length !== 6 || isLoading}
                                    className="w-full py-4 bg-brand-accent text-brand-bg rounded-button font-bold hover:bg-brand-accent/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                >
                                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify & Enable"}
                                </button>

                                <button
                                    onClick={() => setStep("qr")}
                                    className="mt-6 text-sm text-brand-text-secondary hover:text-white transition-colors"
                                >
                                    Back to QR Code
                                </button>
                            </motion.div>
                        )}

                        {/* Step 4: Recovery Codes */}
                        {step === "recovery" && (
                            <motion.div
                                key="recovery"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-center"
                            >
                                <div className="w-16 h-16 rounded-2xl bg-green-500/10 flex items-center justify-center border border-green-500/20 mx-auto mb-8">
                                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                                </div>
                                <h2 className="text-xl text-white mb-4">MFA Enabled</h2>
                                <p className="text-sm text-brand-text-secondary mb-8 leading-relaxed">
                                    Backup recovery codes are generated. If you lose access to your device, these codes are the ONLY way to recover your account.
                                </p>

                                <div className="grid grid-cols-2 gap-3 mb-10">
                                    {recoveryCodes.map((c, i) => (
                                        <div key={i} className="bg-white/5 border border-white/5 py-2 px-3 rounded-lg text-sm font-mono text-white/80">
                                            {c}
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-4">
                                    <button
                                        onClick={downloadRecoveryCodes}
                                        className="w-full py-4 bg-white text-brand-bg rounded-button font-bold hover:bg-white/90 transition-all flex items-center justify-center gap-2"
                                    >
                                        <Download className="w-5 h-5" /> Download Codes (.txt)
                                    </button>
                                    <button
                                        onClick={() => window.location.href = "/dashboard"}
                                        className="w-full py-4 bg-transparent text-white border border-white/10 rounded-button font-bold hover:bg-white/5 transition-all"
                                    >
                                        Continue to Dashboard
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </main>
    );
}
