"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { X, Shield, Globe, User, Lock, Plus, AlertCircle, FileText } from "lucide-react";
import { VaultCrypto } from "@/lib/vault/crypto";
import { VaultRiskEngine } from "@/lib/vault/risk-engine";
import { useVault } from "@/lib/providers/VaultProvider";

export default function AddCredentialModal({ isOpen, onClose, onSuccess }: { isOpen: boolean, onClose: () => void, onSuccess: () => void }) {
    const { masterKey } = useVault();
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [url, setURL] = useState("");
    const [category, setCategory] = useState("Social");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleSave = async () => {
        if (!masterKey) return;
        setLoading(true);
        setError("");

        try {
            // 1. Calculate Risk Locally (only for non-notes)
            let healthScore = 100;
            let isBreached = false;

            if (category !== "Secure Note") {
                const entropy = VaultRiskEngine.calculateEntropy(password);
                const breachCount = await VaultRiskEngine.checkBreach(password);
                isBreached = breachCount > 0;
                healthScore = VaultRiskEngine.calculateHealthScore({
                    entropy,
                    ageInDays: 0,
                    isBreached,
                    has2FA: false
                });
            }

            // 2. Encrypt Client-Side
            const rawData = JSON.stringify({ name, username, password, url });
            const encrypted = await VaultCrypto.encrypt(rawData, masterKey);

            // 3. Send to API
            const res = await fetch("/api/vault", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    encryptedData: encrypted.encryptedData,
                    iv: encrypted.iv,
                    authTag: encrypted.authTag,
                    riskScore: healthScore,
                    category,
                    isBreached,
                }),
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.details || errorData.error || "Failed to save entry");
            }

            onSuccess();
            onClose();
            // Reset form
            setName("");
            setUsername("");
            setPassword("");
            setURL("");
        } catch (err: any) {
            setError(err.message || "Save failed");
        } finally {
            setLoading(false);
        }
    };

    const handleAutoSuggest = () => {
        const n = name.toLowerCase();
        if (n.includes("bank") || n.includes("card") || n.includes("pay") || n.includes("wallet")) setCategory("Finance");
        else if (n.includes("work") || n.includes("office") || n.includes("slack") || n.includes("jira")) setCategory("Work");
        else if (n.includes("google") || n.includes("mail") || n.includes("social") || n.includes("insta") || n.includes("x")) setCategory("Social");
        else if (n.includes("note") || n.includes("secret") || n.includes("confidential") || n.includes("draft")) setCategory("Secure Note");
        else if (n.includes("personal") || n.includes("home")) setCategory("Personal");
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#020617]/90 backdrop-blur-md">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-lg bg-[#0f172a] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl relative"
            >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-transparent opacity-50 transition-all group-hover:opacity-100" />

                <div className="p-6 border-b border-white/5 flex items-center justify-between">
                    <h2 className="text-xs font-black text-white uppercase tracking-[0.2em] flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-600/10 rounded-lg flex items-center justify-center border border-blue-500/20">
                            <Plus size={16} className="text-blue-500" />
                        </div>
                        {category === "Secure Note" ? "Ciphertext Deposition" : "Secure Entry Expansion"}
                    </h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full transition-colors group">
                        <X size={20} className="text-slate-500 group-hover:text-white transition-colors" />
                    </button>
                </div>

                <div className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Resource Name" value={name} onChange={setName} icon={Shield} placeholder="Google, Vault Note, etc." />
                        <div className="space-y-2 relative">
                            <Input label="Category" value={category} onChange={setCategory} icon={Globe} select options={["Social", "Finance", "Work", "Personal", "Secure Note", "Other"]} />
                            <button
                                onClick={handleAutoSuggest}
                                className="absolute right-2 bottom-4 text-[8px] font-black text-blue-500 uppercase tracking-widest hover:text-white transition-colors py-1 px-2 bg-blue-500/5 rounded hover:bg-blue-500/10"
                            >
                                AI_ORGANIZE
                            </button>
                        </div>
                    </div>

                    <Input label="Public Identifier" value={username} onChange={setUsername} icon={User} placeholder={category === "Secure Note" ? "Label (optional)" : "user@example.com"} />

                    <div className="space-y-4">
                        <Input
                            label={category === "Secure Note" ? "Confidential Content" : "Secure Payload (Password)"}
                            value={password}
                            onChange={setPassword}
                            icon={category === "Secure Note" ? FileText : Lock}
                            password={category !== "Secure Note"}
                            textarea={category === "Secure Note"}
                            placeholder={category === "Secure Note" ? "Enter your encrypted notes here..." : "••••••••••••"}
                        />

                        {password && category !== "Secure Note" && (
                            <div className="px-4 py-2 bg-blue-500/5 rounded-xl flex items-center justify-between">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Entropy Strength</span>
                                <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{VaultRiskEngine.calculateEntropy(password)} bits</span>
                            </div>
                        )}
                    </div>

                    <Input label="Target Vector (URL)" value={url} onChange={setURL} icon={Globe} placeholder="https://..." />

                    <div className="pt-4">
                        {error && (
                            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-[10px] font-black uppercase tracking-widest flex items-center gap-3">
                                <AlertCircle size={16} />
                                {error}
                            </div>
                        )}

                        <button
                            onClick={handleSave}
                            disabled={loading || !password || !name}
                            className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:opacity-20 disabled:grayscale text-white font-black text-xs tracking-[0.2em] rounded-2xl transition-all shadow-[0_10px_30px_rgba(37,99,235,0.2)] flex items-center justify-center gap-3 active:scale-[0.98]"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                category === "Secure Note" ? "COMMIT_ENCRYPTED_NOTE" : "INITIALIZE_CRYPTO_WRITE"
                            )}
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

function Input({ label, value, onChange, icon: Icon, placeholder, password, select, options, textarea }: any) {
    return (
        <div className="space-y-2 group">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-1 group-focus-within:text-blue-500 transition-colors">{label}</label>
            <div className="relative">
                <Icon className="absolute left-4 top-4 w-4 h-4 text-slate-600 group-focus-within:text-blue-500 transition-colors" />
                {select ? (
                    <select
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500/50 appearance-none text-[11px] font-bold tracking-widest h-[52px]"
                    >
                        {options.map((opt: string) => <option key={opt} value={opt} className="bg-[#0f172a]">{opt}</option>)}
                    </select>
                ) : textarea ? (
                    <textarea
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500/50 transition-all text-[11px] font-medium tracking-wide placeholder:text-slate-700 min-h-[120px] resize-none"
                        placeholder={placeholder}
                    />
                ) : (
                    <input
                        type={password ? "password" : "text"}
                        value={value}
                        onChange={(e) => onChange(e.target.value)}
                        className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-white focus:outline-none focus:border-blue-500/50 transition-all text-[11px] font-medium tracking-wide placeholder:text-slate-700 h-[52px]"
                        placeholder={placeholder}
                    />
                )}
            </div>
        </div>
    );
}
