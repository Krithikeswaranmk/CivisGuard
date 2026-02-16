import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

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
        async jwt({ token, user, trigger, session }) {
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
            if (token?.id) {
                session.user.id = token.id as string;
                (session.user as any).onboardingCompleted = token.onboardingCompleted as boolean;
            }
            return session;
        },
    },
} satisfies NextAuthConfig;
