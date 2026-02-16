"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Shield, Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export const Navbar = () => {
    const { data: session, status } = useSession();
    const [isScrolled, setIsScrolled] = useState(false);
    const [activeSection, setActiveSection] = useState("");
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navLinks = [
        { name: "Features", href: "#features" },
        { name: "Pricing", href: "#pricing" },
        { name: "Compliance", href: "#compliance" },
        { name: "Security", href: "#security" },
        { name: "Research", href: "#research" },
    ];

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveSection(entry.target.id);
                        // Non-blocking hash update
                        if (window.location.hash !== `#${entry.target.id}`) {
                            window.history.replaceState(null, "", `#${entry.target.id}`);
                        }
                    }
                });
            },
            { threshold: 0.3, rootMargin: "-80px 0px -50% 0px" }
        );

        const sectionIds = ["features", "pricing", "compliance", "security", "research"];
        sectionIds.forEach((id) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });

        window.addEventListener("scroll", handleScroll);
        return () => {
            window.removeEventListener("scroll", handleScroll);
            observer.disconnect();
        };
    }, []);

    const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        const targetId = href.replace("#", "");
        const element = document.getElementById(targetId);
        if (element) {
            const offset = 80;
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = element.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: "smooth",
            });
            setIsMobileMenuOpen(false);
        }
    };

    return (
        <nav
            className={cn(
                "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-6 py-4",
                isScrolled ? "glass bg-brand-bg/80 backdrop-blur-md border-b border-white/5 py-3" : "bg-transparent"
            )}
        >
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo */}
                <div
                    className="flex items-center gap-2 group cursor-pointer"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                >
                    <div className="w-10 h-10 rounded-xl bg-brand-accent/10 flex items-center justify-center border border-brand-accent/20 group-hover:scale-110 transition-all border-brand-accent/40 shadow-[0_0_15px_rgba(56,189,248,0.2)]">
                        <Shield className="w-5 h-5 text-brand-accent" />
                    </div>
                    <span className="text-xl font-bold text-white tracking-tight">Civis<span className="text-brand-accent">Guard</span></span>
                </div>

                {/* Desktop Links */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <a
                            key={link.name}
                            href={link.href}
                            onClick={(e) => handleNavClick(e, link.href)}
                            className={cn(
                                "text-sm font-medium transition-all hover:text-brand-accent relative py-2",
                                activeSection === link.href.replace("#", "") ? "text-brand-accent" : "text-brand-text-secondary"
                            )}
                        >
                            {link.name}
                            {activeSection === link.href.replace("#", "") && (
                                <motion.div
                                    layoutId="activeNav"
                                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-accent"
                                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                />
                            )}
                        </a>
                    ))}
                </div>

                {/* CTA Buttons */}
                <div className="hidden md:flex items-center gap-4">
                    {status === "loading" ? (
                        <div className="w-20 h-8 bg-white/5 rounded-button animate-pulse" />
                    ) : session ? (
                        <div className="flex items-center gap-3">
                            <Link
                                href="/dashboard"
                                className="flex items-center gap-2 text-sm font-semibold text-white/70 hover:text-white transition-colors"
                            >
                                <LayoutDashboard className="w-4 h-4" />
                                Dashboard
                            </Link>
                            <button
                                onClick={() => signOut()}
                                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2 rounded-button text-sm font-bold transition-all"
                            >
                                <LogOut className="w-4 h-4" />
                                Sign Out
                            </button>
                        </div>
                    ) : (
                        <>
                            <Link href="/login" className="text-sm font-semibold text-white/70 hover:text-white transition-colors">Login</Link>
                            <Link href="/signup" className="bg-white text-brand-bg px-5 py-2.5 rounded-button text-sm font-bold hover:bg-white/90 transition-all active:scale-95 shadow-lg shadow-white/5">
                                Create Account
                            </Link>
                        </>
                    )}
                </div>

                {/* Mobile Toggle */}
                <button className="md:hidden text-white" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                    {isMobileMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden absolute top-full left-0 right-0 bg-brand-bg border-b border-white/5 overflow-hidden"
                    >
                        <div className="p-6 flex flex-col gap-6">
                            {navLinks.map((link) => (
                                <a
                                    key={link.name}
                                    href={link.href}
                                    onClick={(e) => handleNavClick(e, link.href)}
                                    className={cn(
                                        "text-lg font-medium",
                                        activeSection === link.href.replace("#", "") ? "text-brand-accent" : "text-brand-text-secondary"
                                    )}
                                >
                                    {link.name}
                                </a>
                            ))}
                            <div className="flex flex-col gap-4 pt-4 border-t border-white/5">
                                {session ? (
                                    <>
                                        <Link href="/dashboard" className="w-full py-3 text-white/70 font-semibold border border-white/10 rounded-button text-center flex items-center justify-center gap-2">
                                            <LayoutDashboard className="w-5 h-5" />
                                            Dashboard
                                        </Link>
                                        <button
                                            onClick={() => signOut()}
                                            className="w-full py-3 bg-red-500/10 text-red-400 font-bold rounded-button text-center flex items-center justify-center gap-2"
                                        >
                                            <LogOut className="w-5 h-5" />
                                            Sign Out
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <Link href="/login" className="w-full py-3 text-white/70 font-semibold border border-white/10 rounded-button text-center">Login</Link>
                                        <Link href="/signup" className="w-full py-3 bg-white text-brand-bg font-bold rounded-button text-center">Create Account</Link>
                                    </>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};
