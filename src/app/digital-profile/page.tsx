"use client";

import React, { useState, useEffect } from "react";
import { ConnectAccountsView } from "./components/ConnectAccountsView";
import { ScanLoadingView } from "./components/ScanLoadingView";
import { DigitalProfileView } from "./components/DigitalProfileView";

export default function DigitalProfilePage() {
    const [view, setView] = useState<"connect" | "scanning" | "profile">("connect");
    const [jobId, setJobId] = useState<string | null>(null);
    const [scanResult, setScanResult] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkLatest = async () => {
            try {
                const res = await fetch('/api/digital-profile/latest');
                const result = await res.json();
                if (result.found) {
                    setScanResult(result.data);
                    setView('profile');
                }
            } catch (err) {
                console.error("Pre-scan check failed:", err);
            } finally {
                setLoading(false);
            }
        };
        checkLatest();
    }, []);

    const handleStartScan = async (inputs: any) => {
        setView("scanning");
        // Call server API to start scan
        const res = await fetch('/api/digital-profile/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...inputs,
                timezoneOffset: -new Date().getTimezoneOffset()
            })
        });
        const data = await res.json();
        if (data?.jobId) {
            setJobId(data.jobId);
        } else {
            setView('connect');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center gap-6">
                <div className="w-16 h-16 border-4 border-blue-600/20 border-t-blue-600 rounded-full animate-spin" />
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] animate-pulse">Syncing Forensic Neural State...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#020617] text-white selection:bg-blue-500/30">
            {view === "connect" && <ConnectAccountsView onStart={handleStartScan} />}
            {view === "scanning" && <ScanLoadingView jobId={jobId} onComplete={(result: any) => { setScanResult(result); setView('profile'); }} />}
            {view === "profile" && <DigitalProfileView data={scanResult} />}
        </div>
    );
}
