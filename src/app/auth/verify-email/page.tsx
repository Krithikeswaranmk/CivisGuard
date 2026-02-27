import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { CheckCircle, XCircle, ArrowRight } from "lucide-react";

export default async function VerifyEmailPage({
    searchParams,
}: {
    searchParams: Promise<{ token?: string }>;
}) {
    const { token } = await searchParams;
    let isSuccess = false;
    let message = "";

    if (!token) {
        message = "Invalid verification link. Please checking your email again.";
    } else {
        let verificationToken = null;
        try {
            verificationToken = await prisma.verificationToken.findUnique({
                where: { token },
            });
        } catch (dbError) {
            console.warn("[Verify Page] Prisma failed, trying Supabase SDK fallback...");
            const { getSupabaseAdmin } = await import("@/lib/supabase");
            const supabaseAdmin = getSupabaseAdmin();
            if (supabaseAdmin) {
                const { data, error } = await supabaseAdmin
                    .from("VerificationToken")
                    .select("*")
                    .eq("token", token)
                    .single();
                if (!error) verificationToken = data;
            }
        }

        if (!verificationToken) {
            message = "This verification link is invalid or has expired.";
        } else if (new Date() > new Date(verificationToken.expires)) {
            message = "This verification link has expired. Please request a new one.";
        } else {
            // Valid token!
            let user = null;
            try {
                user = await prisma.user.findUnique({
                    where: { email: verificationToken.identifier },
                });
            } catch (dbError) {
                console.warn("[Verify Page] Prisma user lookup failed, trying Supabase SDK fallback...");
                const { getSupabaseAdmin } = await import("@/lib/supabase");
                const supabaseAdmin = getSupabaseAdmin();
                if (supabaseAdmin) {
                    const { data, error } = await supabaseAdmin
                        .from("User")
                        .select("*")
                        .eq("email", verificationToken.identifier)
                        .single();
                    if (!error) user = data;
                }
            }

            if (!user) {
                message = "User not found associated with this token.";
            } else {
                // Verify user
                try {
                    await prisma.user.update({
                        where: { id: user.id },
                        data: { emailVerified: new Date() },
                    });

                    await prisma.verificationToken.delete({
                        where: { token },
                    });
                } catch (dbError) {
                    console.warn("[Verify Page] Prisma update failed, trying Supabase SDK fallback...");
                    const { getSupabaseAdmin } = await import("@/lib/supabase");
                    const supabaseAdmin = getSupabaseAdmin();
                    if (supabaseAdmin) {
                        await supabaseAdmin
                            .from("User")
                            .update({ emailVerified: new Date().toISOString() })
                            .eq("id", user.id);

                        await supabaseAdmin
                            .from("VerificationToken")
                            .delete()
                            .eq("token", token);
                    }
                }

                isSuccess = true;
                message = "Your email has been successfully verified.";
            }
        }
    }

    return (
        <main className="min-h-screen bg-brand-bg flex items-center justify-center p-6 selection:bg-brand-accent/30">
            <div className="w-full max-w-md bg-brand-card/20 backdrop-blur-md border border-white/5 rounded-[24px] p-8 md:p-12 text-center shadow-2xl">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border mx-auto mb-8 shadow-[0_0_20px_rgba(56,189,248,0.1)] ${isSuccess ? 'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-red-500'}`}>
                    {isSuccess ? <CheckCircle className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
                </div>

                <h1 className="text-2xl text-white mb-4">{isSuccess ? "Email Verified" : "Verification Failed"}</h1>
                <p className="text-brand-text-secondary mb-8 leading-relaxed">
                    {message}
                </p>

                <div className="space-y-4">
                    <Link
                        href="/login"
                        className="w-full py-4 bg-white text-brand-bg rounded-button font-bold hover:bg-white/90 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                    >
                        {isSuccess ? "Continue to Login" : "Back to Login"} <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {!isSuccess && (
                    <p className="mt-6 text-xs text-brand-text-secondary">
                        If your link expired, try logging in to request a new one.
                    </p>
                )}
            </div>
        </main>
    );
}
