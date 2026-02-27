"use client";

import React from "react";

export default function Loading() {
    return (
        <div className="space-y-10 animate-pulse">
            {/* Header Skeleton */}
            <div className="space-y-4">
                <div className="h-10 bg-slate-900 rounded-xl w-64" />
                <div className="flex gap-4">
                    <div className="h-4 bg-slate-900 rounded-lg w-40" />
                    <div className="h-4 bg-slate-900 rounded-lg w-32" />
                </div>
            </div>

            {/* Grid Skeleton */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                    <div key={i} className="h-40 bg-slate-900/50 border border-slate-900 rounded-3xl" />
                ))}
            </div>

            {/* Large Modules Skeleton */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {[1, 2].map((i) => (
                    <div key={i} className="h-[400px] bg-slate-900/50 border border-slate-900 rounded-3xl" />
                ))}
            </div>
        </div>
    );
}
