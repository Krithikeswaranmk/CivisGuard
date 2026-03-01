"use client";

import React, { useEffect, useState } from "react";
import { useVault } from "@/lib/providers/VaultProvider";
import UnlockScreen from "./components/UnlockScreen";
import VaultDashboard from "./components/VaultDashboard";
import VaultEnrollment from "./components/VaultEnrollment";
import { motion, AnimatePresence } from "framer-motion";

export default function VaultPage() {
    const { isLocked } = useVault();
    const [metadata, setMetadata] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchMetadata() {
            try {
                const res = await fetch("/api/vault/metadata");
                if (res.ok) {
                    const data = await res.json();
                    setMetadata(data);
                }
            } catch (error) {
                console.error("Failed to fetch metadata");
            } finally {
                setLoading(false);
            }
        }
        fetchMetadata();
    }, []);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Establishing Secure Link</span>
        </div>
    );

    if (!metadata) {
        return <VaultEnrollment onComplete={(newMeta) => setMetadata(newMeta)} />;
    }

    return (
        <div className="min-h-[calc(100vh-120px)] relative">
            <AnimatePresence mode="wait">
                {isLocked ? (
                    <motion.div
                        key="unlock"
                        initial={{ opacity: 0, scale: 0.98, filter: "blur(10px)" }}
                        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                        exit={{ opacity: 0, scale: 1.05, filter: "blur(20px)" }}
                        transition={{ duration: 0.5, ease: "circOut" }}
                    >
                        <UnlockScreen metadata={metadata} />
                    </motion.div>
                ) : (
                    <motion.div
                        key="dashboard"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "circOut" }}
                    >
                        <VaultDashboard />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
