import { LoginForm } from "@/components/auth/LoginForm";
import { ShieldCheck, Lock, KeyRound, Fingerprint } from "lucide-react";
import Link from "next/link";

export const metadata = {
    title: "Login | CivisGuard",
    description: "Securely access your privacy intelligence dashboard.",
};

export default function LoginPage() {
    return (
        <div className="flex min-h-screen bg-[#0A0A0B]">
            {/* Left Panel - Security Reinforcement */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden bg-[#121214] flex-col justify-between p-12">
                {/* Background Pattern */}
                <div className="absolute inset-0 z-0 opacity-20">
                    <div className="absolute top-0 -left-1/4 w-full h-full bg-gradient-to-tr from-blue-500/20 to-transparent blur-[120px]" />
                    <div className="absolute bottom-0 -right-1/4 w-full h-full bg-gradient-to-tl from-cyan-500/20 to-transparent blur-[120px]" />
                </div>

                {/* Content */}
                <div className="relative z-10 space-y-8 mt-20">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                            </span>
                            <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Secure Access</span>
                        </div>
                        <h1 className="text-5xl font-bold text-white leading-tight mb-4">
                            Welcome Back to <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">CivisGuard</span>
                        </h1>
                        <p className="text-xl text-gray-400 max-w-lg">
                            Access your privacy intelligence dashboard securely. protecting sensitive behavioral and permission-derived insights.
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-start gap-4">
                            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                                <Lock className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold">Encrypted Session Management</h3>
                                <p className="text-gray-400 text-sm">End-to-end encryption for all active sessions.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400">
                                <KeyRound className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold">Multi-Factor Authentication</h3>
                                <p className="text-gray-400 text-sm">Enhanced security with TOTP and backup codes.</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-4">
                            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-white font-semibold">Zero-Trust Access Control</h3>
                                <p className="text-gray-400 text-sm">Strict validation for every request.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 text-xs text-gray-500">
                    <p className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        Anti-Phishing Note: We will never ask for your password via email.
                    </p>
                </div>
            </div>

            {/* Right Panel - Login Form */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 lg:p-12 relative">
                <Link href="/" className="absolute top-8 right-8 text-sm text-gray-400 hover:text-white transition-colors">
                    Back to Home
                </Link>

                <div className="w-full max-w-[420px] bg-[#18181B] p-8 rounded-2xl border border-white/5 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-[80px] -z-10" />

                    <div className="mb-8">
                        <Fingerprint className="w-12 h-12 text-blue-500 mb-4" />
                        <h2 className="text-2xl font-bold text-white mb-2">Sign In</h2>
                        <p className="text-gray-400 text-sm">
                            Enter your credentials to continue.
                        </p>
                    </div>

                    <LoginForm />
                </div>
            </div>
        </div>
    );
}
