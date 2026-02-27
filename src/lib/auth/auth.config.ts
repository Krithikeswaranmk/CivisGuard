import type { NextAuthConfig } from "next-auth";

export default {
    providers: [],
    pages: {
        signIn: "/login",
        newUser: "/signup",
        error: "/login", // Generic error redirect
    },
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    callbacks: {
        async jwt({ token, user, account, profile, isNewUser, trigger, session }) {
            // On initial sign in, persist important fields
            if (user) {
                token.id = user.id;
                token.onboardingCompleted = (user as any).onboardingCompleted;
            }

            // Handle session update
            if (trigger === "update" && session) {
                token.onboardingCompleted = session.onboardingCompleted;
            }

            return token;
        },
        async session({ session, token }) {
            // Expose only safe, non-sensitive fields to the client session
            if (token?.id) {
                session.user.id = token.id as string;
                (session.user as any).onboardingCompleted = token.onboardingCompleted as boolean;
            }
            // IMPORTANT: do NOT attach accessToken/refreshToken to session
            return session;
        },
    },
} satisfies NextAuthConfig;
