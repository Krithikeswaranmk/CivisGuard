import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";

/**
 * Server-side route protection for the dashboard.
 * Should be used in layout.tsx or page.tsx (Server Components).
 */
export async function protectRoute() {
    const session = await auth();

    if (!session || !session.user) {
        redirect("/login");
    }

    return session.user;
}

/**
 * Validates if the user has the required role.
 */
export function authorizeRole(user: { role?: string }, requiredRole: 'USER' | 'ADMIN') {
    if (user.role !== requiredRole && user.role !== 'ADMIN') {
        redirect("/unauthorized");
    }
}
