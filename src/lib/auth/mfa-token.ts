import { SignJWT, jwtVerify } from "jose";

const SECRET = new TextEncoder().encode(process.env.AUTH_SECRET);

export async function generateMfaToken(email: string) {
    return await new SignJWT({ email, type: "mfa_pending" })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("5m") // 5 minutes to complete MFA
        .sign(SECRET);
}

export async function verifyMfaToken(token: string) {
    try {
        const { payload } = await jwtVerify(token, SECRET);
        if (payload.type !== "mfa_pending") return null;
        return payload.email as string;
    } catch (error) {
        return null; // Invalid or expired
    }
}
