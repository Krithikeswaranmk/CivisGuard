"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2 } from "lucide-react";

interface LegalModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const LegalModal = ({ isOpen, onClose }: LegalModalProps) => {
    const points = [
        "We do not sell your data",
        "You retain ownership of your data",
        "You may delete your account anytime",
        "We only analyze authorized metadata",
        "No private content is accessed"
    ];

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 20 }}
                        className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-brand-bg border border-white/5 rounded-2xl p-8 z-[70] shadow-2xl"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <h3 className="text-white text-xl">Terms Summary</h3>
                            <button onClick={onClose} className="text-brand-text-secondary hover:text-white transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="space-y-4 mb-8">
                            {points.map((point) => (
                                <div key={point} className="flex gap-3 text-brand-text-secondary">
                                    <CheckCircle2 className="w-5 h-5 text-brand-accent shrink-0" />
                                    <span className="text-sm">{point}</span>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={onClose}
                            className="w-full bg-white text-brand-bg py-3 rounded-button font-bold hover:bg-white/90 transition-all"
                        >
                            I Understand
                        </button>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
