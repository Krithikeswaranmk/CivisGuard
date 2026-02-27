"use client";

import React, { useState } from "react";
import { ConnectAccountsView } from "./components/ConnectAccountsView";
import { ScanLoadingView } from "./components/ScanLoadingView";
import { DigitalProfileView } from "./components/DigitalProfileView";

export default function DigitalProfilePage() {
    const [view, setView] = useState<"connect" | "scanning" | "profile">("connect");
    const [jobId, setJobId] = useState<string | null>(null);
    const [scanResult, setScanResult] = useState<any | null>(null);

    const handleStartScan = async (inputs: any) => {
        setView("scanning");
        // Call server API to start scan
        const res = await fetch('/api/digital-profile/scan', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...inputs,
                timezoneOffset: -new Date().getTimezoneOffset() // Minutes from UTC (e.g., 330 for +5:30)
            })
        });
        const data = await res.json();
        if (data?.jobId) {
            setJobId(data.jobId);
        } else {
            // fallback to profile in case of error
            setView('connect');
        }
    };

    // Polling handled by ScanLoadingView which will call onComplete with result

    return (
        <div className="min-h-screen bg-[#020617] text-white selection:bg-blue-500/30">
            {view === "connect" && <ConnectAccountsView onStart={handleStartScan} />}
            {view === "scanning" && <ScanLoadingView jobId={jobId} onComplete={(result: any) => { setScanResult(result); setView('profile'); }} />}
            {view === "profile" && <DigitalProfileView data={scanResult} />}
        </div>
    );
}
