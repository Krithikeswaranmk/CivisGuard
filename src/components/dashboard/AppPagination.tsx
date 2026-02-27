"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface AppPaginationProps {
    page: number;
    totalPages: number;
    setPage: (p: number) => void;
}

export const AppPagination = ({ page, totalPages, setPage }: AppPaginationProps) => {
    if (totalPages <= 1) return null;

    return (
        <div className="flex items-center justify-between mt-8 pt-6 border-t border-white/5">
            <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                Showing Page <span className="text-white">{page}</span> of <span className="text-white">{totalPages}</span>
            </div>

            <div className="flex items-center gap-2">
                <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="w-10 h-10 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:bg-white/[0.05] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronLeft className="w-5 h-5" />
                </button>

                <div className="flex items-center gap-1">
                    {[...Array(totalPages)].map((_, i) => {
                        const p = i + 1;
                        if (totalPages > 5 && Math.abs(p - page) > 1 && p !== 1 && p !== totalPages) {
                            if (p === 2 || p === totalPages - 1) return <span key={p} className="text-slate-700 px-1">...</span>;
                            return null;
                        }
                        return (
                            <button
                                key={p}
                                onClick={() => setPage(p)}
                                className={cn(
                                    "w-10 h-10 rounded-xl text-[10px] font-black transition-all",
                                    page === p
                                        ? "bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.3)]"
                                        : "bg-white/[0.02] border border-white/5 text-slate-500 hover:border-white/10 hover:text-white"
                                )}
                            >
                                {p}
                            </button>
                        );
                    })}
                </div>

                <button
                    disabled={page === totalPages}
                    onClick={() => setPage(page + 1)}
                    className="w-10 h-10 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-slate-400 hover:bg-white/[0.05] hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
                >
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};
