"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Shield,
    Zap,
    FileSearch,
    ChevronRight,
    ChevronLeft,
    CheckCircle2,
    AlertTriangle,
    Eye,
    EyeOff,
    Info,
    Lock,
    ArrowRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { submitOnboarding } from "@/app/actions/auth/onboarding";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";

// --- Components ---

const StepIndicator = ({ current, total }: { current: number; total: number }) => (
    <div className="fixed top-0 left-0 w-full h-1 bg-white/5 z-50">
        <motion.div
            className="h-full bg-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${(current / total) * 100}%` }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
        />
        <div className="absolute top-4 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-widest text-gray-500 font-bold">
            Step {current} of {total}
        </div>
    </div>
);

// --- Steps ---

const Step1 = ({ onNext }: { onNext: () => void }) => (
    <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="max-w-3xl w-full space-y-8"
    >
        <div className="space-y-4 text-center">
            <h1 className="text-4xl font-bold text-white tracking-tight">Welcome to CivisGuard</h1>
            <p className="text-gray-400 text-lg">Before we begin, here’s what we do — and what we do not do.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-12">
            <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-blue-400 font-bold uppercase tracking-wider text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    We Analyze
                </div>
                <ul className="space-y-3 text-sm text-gray-300">
                    <li className="flex gap-2">
                        <span className="text-blue-500 shrink-0">•</span>
                        Manually uploaded policy documents
                    </li>
                    <li className="flex gap-2">
                        <span className="text-blue-500 shrink-0">•</span>
                        Authorized browser-visible metadata
                    </li>
                    <li className="flex gap-2">
                        <span className="text-blue-500 shrink-0">•</span>
                        Publicly available signals
                    </li>
                </ul>
            </div>

            <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-red-400 font-bold uppercase tracking-wider text-xs">
                    <EyeOff className="w-4 h-4" />
                    We Never
                </div>
                <ul className="space-y-3 text-sm text-gray-300">
                    <li className="flex gap-2">
                        <span className="text-red-500 shrink-0">•</span>
                        Access private messages
                    </li>
                    <li className="flex gap-2">
                        <span className="text-red-500 shrink-0">•</span>
                        Scan your email
                    </li>
                    <li className="flex gap-2">
                        <span className="text-red-500 shrink-0">•</span>
                        Crawl behind logins
                    </li>
                    <li className="flex gap-2">
                        <span className="text-red-500 shrink-0">•</span>
                        Auto-detect accounts
                    </li>
                    <li className="flex gap-2">
                        <span className="text-red-500 shrink-0">•</span>
                        Perform hidden tracking
                    </li>
                </ul>
            </div>
        </div>

        <div className="flex justify-center pt-8">
            <button
                onClick={onNext}
                className="group flex items-center gap-2 bg-white text-black font-bold px-8 py-4 rounded-xl hover:bg-gray-200 transition-all"
            >
                Continue
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
        </div>
    </motion.div>
);

const Step2 = ({
    consent,
    setConsent,
    onNext,
    onBack
}: {
    consent: boolean;
    setConsent: (v: boolean) => void;
    onNext: () => void;
    onBack: () => void;
}) => {
    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-2xl w-full space-y-8"
        >
            <div className="space-y-4 text-center">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Shield className="w-8 h-8 text-blue-500" />
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Enable Basic Privacy Monitoring</h1>
                <p className="text-gray-400">
                    CivisGuard analyzes authorized metadata signals to generate your privacy score.
                </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-8">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="font-bold text-white text-lg">Basic Monitoring</div>
                        <div className="text-sm text-gray-500">Core intelligence and score generation</div>
                    </div>
                    <button
                        onClick={() => setConsent(!consent)}
                        className={cn(
                            "w-14 h-7 rounded-full transition-all relative p-1",
                            consent ? "bg-blue-500" : "bg-gray-700"
                        )}
                    >
                        <motion.div
                            className="w-5 h-5 bg-white rounded-full shadow-lg"
                            animate={{ x: consent ? 28 : 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                    </button>
                </div>

                {!consent && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 overflow-hidden">
                        <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                        <p className="text-sm text-red-200">
                            Basic monitoring is required for core functionality. You cannot proceed without enabling this.
                        </p>
                    </div>
                )}

                <div className="space-y-4 pt-4 border-t border-white/10">
                    <label className="flex gap-3 cursor-pointer group">
                        <div className="pt-1">
                            <input
                                type="checkbox"
                                checked={consent}
                                onChange={() => setConsent(!consent)}
                                className="w-4 h-4 rounded border-white/20 bg-transparent text-blue-500 focus:ring-offset-0 focus:ring-blue-500"
                            />
                        </div>
                        <p className="text-sm text-gray-400 leading-relaxed group-hover:text-gray-300 transition-colors">
                            I consent to CivisGuard processing authorized metadata signals to generate a privacy score.
                            I have read and agree to the <Link href="/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Privacy Policy</Link> and <Link href="/legal/terms" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">Terms of Service</Link>.
                        </p>
                    </label>
                </div>
            </div>

            <div className="flex items-center justify-between pt-8">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors font-bold px-4"
                >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                </button>
                <button
                    disabled={!consent}
                    onClick={onNext}
                    className="flex items-center gap-2 bg-white text-black font-bold px-8 py-4 rounded-xl hover:bg-gray-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Continue
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </motion.div>
    );
};

const Step3 = ({
    consent,
    setConsent,
    onNext,
    onBack,
    isSubmitting
}: {
    consent: boolean;
    setConsent: (v: boolean) => void;
    onNext: () => void;
    onBack: () => void;
    isSubmitting: boolean;
}) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-2xl w-full space-y-8"
        >
            <div className="space-y-4 text-center">
                <div className="w-16 h-16 bg-purple-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                    <Zap className="w-8 h-8 text-purple-500" />
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Advanced Behavioral Inference</h1>
                <p className="text-gray-400">
                    This optional feature estimates potential behavioral insights that may be derived from observable signals.
                </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-8">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="font-bold text-white text-lg">Enable Behavioral Inference</div>
                        <div className="text-sm text-gray-500">Discover hidden digital signatures</div>
                    </div>
                    <button
                        onClick={() => setConsent(!consent)}
                        className={cn(
                            "w-14 h-7 rounded-full transition-all relative p-1",
                            consent ? "bg-purple-500" : "bg-gray-700"
                        )}
                    >
                        <motion.div
                            className="w-5 h-5 bg-white rounded-full shadow-lg"
                            animate={{ x: consent ? 28 : 0 }}
                            transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        />
                    </button>
                </div>

                <div className="bg-yellow-500/5 border border-yellow-500/10 rounded-xl p-4 flex gap-3">
                    <Info className="w-5 h-5 text-yellow-400 shrink-0" />
                    <ul className="text-xs text-yellow-200/70 space-y-1.5 list-disc pl-4">
                        <li>This feature is strictly optional.</li>
                        <li>It may generate new derived insights.</li>
                        <li>You may disable anytime.</li>
                        <li>You may permanently delete generated profiles.</li>
                    </ul>
                </div>

                <div className="space-y-4">
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="text-sm font-bold text-gray-400 hover:text-white transition-colors flex items-center gap-2"
                    >
                        What does this mean?
                        <motion.div animate={{ rotate: isExpanded ? 90 : 0 }}>
                            <ChevronRight className="w-4 h-4" />
                        </motion.div>
                    </button>

                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="text-sm text-gray-500 leading-relaxed space-y-4 overflow-hidden"
                            >
                                <p>
                                    Behavioral inference uses machine learning to identify hidden traits such as professional seniority,
                                    location patterns, and interests based exclusively on observable metadata.
                                </p>
                                <div className="space-y-2">
                                    <div className="text-white font-medium">Your Control</div>
                                    <p>
                                        Under GDPR and CCPA, derived data is personal data. CivisGuard gives you full
                                        authority to view, audit, and purge these inferences at any time.
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            <div className="flex items-center justify-between pt-8">
                <button
                    onClick={onBack}
                    className="flex items-center gap-2 text-gray-500 hover:text-white transition-colors font-bold px-4"
                >
                    <ChevronLeft className="w-4 h-4" />
                    Back
                </button>
                <button
                    onClick={onNext}
                    disabled={isSubmitting}
                    className="flex items-center gap-3 bg-white text-black font-bold px-8 py-4 rounded-xl hover:bg-gray-200 transition-all font-bold disabled:opacity-50"
                >
                    {isSubmitting ? (
                        <>
                            <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                            Finalizing...
                        </>
                    ) : (
                        <>
                            Finish Setup
                            <ArrowRight className="w-4 h-4" />
                        </>
                    )}
                </button>
            </div>
        </motion.div>
    );
};


export default function OnboardingPage() {
    const router = useRouter();
    const { update } = useSession();
    const [step, setStep] = useState(1);
    const [basicConsent, setBasicConsent] = useState(true);
    const [inferenceConsent, setInferenceConsent] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const totalSteps = 3;

    const handleNext = () => {
        if (step === totalSteps) {
            handleSubmit();
        } else {
            setStep(s => Math.min(s + 1, totalSteps));
        }
    };

    const handleBack = () => setStep(s => Math.max(s - 1, 1));

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const result = await submitOnboarding({
            basicMonitoringConsent: basicConsent,
            inferenceConsent: inferenceConsent,
        });

        if (result.success) {
            // Update the session JWT so the middleware allows entry to /digital-profile
            await update({ onboardingCompleted: true });

            router.push("/digital-profile");
            router.refresh();
        } else {
            alert(result.error || "Submission failed");
            setIsSubmitting(false);
        }
    };

    if (isSubmitting) {
        return (
            <div className="min-h-screen bg-[#060607] flex items-center justify-center p-6">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-6"
                >
                    <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mx-auto" />
                    <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-white">Initializing Your Workspace</h2>
                        <p className="text-gray-500">Securing your privacy intelligence baseline...</p>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#060607] flex items-center justify-center p-6 relative overflow-hidden">
            <StepIndicator current={step} total={totalSteps} />

            {/* Background Accents */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-500/5 rounded-full blur-[120px]" />
            </div>

            <AnimatePresence mode="wait">
                {step === 1 && <Step1 key="step1" onNext={handleNext} />}
                {step === 2 && (
                    <Step2
                        key="step2"
                        consent={basicConsent}
                        setConsent={setBasicConsent}
                        onNext={handleNext}
                        onBack={handleBack}
                    />
                )}
                {step === 3 && (
                    <Step3
                        key="step3"
                        consent={inferenceConsent}
                        setConsent={setInferenceConsent}
                        onNext={handleNext}
                        onBack={handleBack}
                        isSubmitting={isSubmitting}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}
