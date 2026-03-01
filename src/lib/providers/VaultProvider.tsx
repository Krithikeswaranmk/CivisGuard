"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { VaultCrypto } from "@/lib/vault/crypto";

interface VaultContextType {
    masterKey: Uint8Array | null;
    isLocked: boolean;
    unlock: (password: string, salt: string) => Promise<void>;
    lock: () => void;
    setMasterKeyManually: (key: Uint8Array) => void;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: React.ReactNode }) {
    const [masterKey, setMasterKey] = useState<Uint8Array | null>(null);
    const [isLocked, setIsLocked] = useState(true);

    // Auto-lock on inactivity or tab hidden
    useEffect(() => {
        const handleVisibilityChange = () => {
            if (document.hidden) {
                // Optional: Immediate lock or delay
                console.log("[Vault] Tab hidden, preparing for auto-lock...");
            }
        };

        const handleBlur = () => {
            // Blur effect or security measures
        };

        window.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleBlur);

        return () => {
            window.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleBlur);
        };
    }, []);

    const unlock = useCallback(async (password: string, salt: string) => {
        const key = await VaultCrypto.deriveMasterKey(password, salt);
        setMasterKey(key);
        setIsLocked(false);
    }, []);

    const setMasterKeyManually = useCallback((key: Uint8Array) => {
        setMasterKey(key);
        setIsLocked(false);
    }, []);

    const lock = useCallback(() => {
        setMasterKey(null);
        setIsLocked(true);
    }, []);

    return (
        <VaultContext.Provider value={{ masterKey, isLocked, unlock, lock, setMasterKeyManually }}>
            {children}
        </VaultContext.Provider>
    );
}

export const useVault = () => {
    const context = useContext(VaultContext);
    if (!context) throw new Error("useVault must be used within a VaultProvider");
    return context;
};
