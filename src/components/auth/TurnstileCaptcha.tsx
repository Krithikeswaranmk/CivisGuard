"use client";

import { useEffect, useRef } from "react";

interface TurnstileCaptchaProps {
    onVerify: (token: string) => void;
}

declare global {
    interface Window {
        onloadTurnstileCallback: () => void;
        turnstile: {
            render: (container: string | HTMLElement, options: any) => string;
            reset: (id: string) => void;
        };
    }
}

export const TurnstileCaptcha = ({ onVerify }: TurnstileCaptchaProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const widgetIdRef = useRef<string | null>(null);

    useEffect(() => {
        const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

        if (!siteKey) {
            console.warn("Cloudflare Turnstile site key is missing.");
            return;
        }

        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onloadTurnstileCallback";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);

        window.onloadTurnstileCallback = () => {
            if (containerRef.current && !widgetIdRef.current) {
                widgetIdRef.current = window.turnstile.render(containerRef.current, {
                    sitekey: siteKey,
                    callback: (token: string) => onVerify(token),
                    theme: "dark",
                });
            }
        };

        return () => {
            document.head.removeChild(script);
            delete (window as any).onloadTurnstileCallback;
        };
    }, [onVerify]);

    return (
        <div className="flex justify-center py-2">
            <div ref={containerRef} />
        </div>
    );
};
