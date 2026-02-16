"use client";

import Link from "next/link";
import { Shield } from "lucide-react";

export const Footer = () => {
    const columns = [
        {
            title: "Product",
            links: ["Features", "Security", "Pricing", "Research"],
        },
        {
            title: "Company",
            links: ["About", "Careers", "Contact", "Newsroom"],
        },
        {
            title: "Trust",
            links: ["Privacy Policy", "Transparency Report", "Control Center"],
        },
        {
            title: "Legal",
            links: ["Terms of Service", "GDPR", "CCPA", "DPA"],
        },
    ];

    return (
        <footer className="bg-brand-bg pt-24 pb-12 border-t border-white/5 relative z-10">
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 md:grid-cols-6 gap-12 mb-20">
                    <div className="col-span-2">
                        <Link href="/" className="flex items-center gap-2 mb-8 group">
                            <div className="w-9 h-9 bg-brand-accent rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                                <Shield className="w-5 h-5 text-brand-bg fill-brand-bg" />
                            </div>
                            <span className="text-xl font-bold tracking-tight text-white">
                                CivisGuard
                            </span>
                        </Link>
                        <p className="text-brand-text-secondary text-sm max-w-xs mb-8 leading-relaxed">
                            Empowering users to understand and control their digital presence through AI-powered privacy intelligence. Built in Silicon Valley.
                        </p>
                    </div>

                    {columns.map((col) => (
                        <div key={col.title}>
                            <h4 className="text-white text-xs font-bold uppercase tracking-[0.2em] mb-8">{col.title}</h4>
                            <ul className="space-y-4">
                                {col.links.map((link) => (
                                    <li key={link}>
                                        <Link href="#" className="text-brand-text-secondary text-sm hover:text-brand-accent transition-colors">
                                            {link}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex flex-col md:flex-row items-center gap-6">
                        <p className="text-brand-text-secondary text-[13px]">
                            © {new Date().getFullYear()} CivisGuard Inc. All rights reserved.
                        </p>
                        <div className="flex gap-6">
                            <Link href="#" className="text-brand-text-secondary hover:text-white transition-colors text-[13px]">Twitter</Link>
                            <Link href="#" className="text-brand-text-secondary hover:text-white transition-colors text-[13px]">LinkedIn</Link>
                            <Link href="#" className="text-brand-text-secondary hover:text-white transition-colors text-[13px]">GitHub</Link>
                        </div>
                    </div>
                    <p className="text-brand-text-secondary text-[13px] font-medium italic opacity-60">
                        “CivisGuard does not sell or trade user data.”
                    </p>
                </div>
            </div>
        </footer>
    );
};
