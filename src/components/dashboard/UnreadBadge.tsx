"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface UnreadBadgeProps {
    count: number;
}

export const UnreadBadge = ({ count }: UnreadBadgeProps) => {
    if (count <= 0) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center border-2 border-[#020617] shadow-[0_0_10px_rgba(239,68,68,0.5)]"
            >
                <span className="text-[8px] font-black text-white leading-none">
                    {count > 9 ? "9+" : count}
                </span>

                {/* Pulse Effect */}
                <motion.div
                    initial={{ scale: 1, opacity: 0.5 }}
                    animate={{ scale: 2, opacity: 0 }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                    className="absolute inset-0 bg-red-500 rounded-full"
                />
            </motion.div>
        </AnimatePresence>
    );
};
