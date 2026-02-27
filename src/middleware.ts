import NextAuth from "next-auth";
import authConfig from "./lib/auth/auth.config";

const { auth } = NextAuth(authConfig);

const publicRoutes = ["/", "/login", "/signup", "/legal/privacy-policy", "/legal/terms"];
const authRoutes = ["/auth/verify-email", "/auth/forgot-password", "/auth/reset-password", "/auth/mfa-challenge"];
const apiAuthPrefix = "/api/auth";

export default auth((req) => {
    const { nextUrl } = req;
    const isLoggedIn = !!req.auth;
    const user = req.auth?.user;

    const isApiAuthRoute = nextUrl.pathname.startsWith(apiAuthPrefix);
    const isPublicRoute = publicRoutes.includes(nextUrl.pathname);
    const isLegalRoute = nextUrl.pathname.startsWith("/legal/");
    const isAuthRoute = authRoutes.includes(nextUrl.pathname);
    const isOnboardingRoute = nextUrl.pathname === "/onboarding";

    if (isApiAuthRoute) return;

    if (isAuthRoute || isPublicRoute || isLegalRoute) {
        if (isLoggedIn) {
            // Only redirect to digital profile from login/signup, let them see the landing page (/)
            if (nextUrl.pathname === "/login" || nextUrl.pathname === "/signup") {
                return Response.redirect(new URL("/digital-profile", nextUrl));
            }
        }
        return;
    }

    if (!isLoggedIn) {
        return Response.redirect(new URL("/login", nextUrl));
    }

    if (isLoggedIn && user) {
        const onboardingCompleted = (user as any)?.onboardingCompleted;

        if (!onboardingCompleted && !isOnboardingRoute) {
            return Response.redirect(new URL("/onboarding", nextUrl));
        }

        if (onboardingCompleted && isOnboardingRoute) {
            return Response.redirect(new URL("/digital-profile", nextUrl));
        }
    }

    return;
});

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
