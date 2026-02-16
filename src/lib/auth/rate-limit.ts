"use server";

import { headers } from "next/headers";

const rateLimitMap = new Map<string, { count: number; lastReset: number }>();

export async function checkRateLimit(key: string, limit: number = 5, windowMs: number = 60000) {
    const headerList = await headers();
    const ip = headerList.get("x-forwarded-for") || "unknown";
    const fullKey = `${key}:${ip}`;

    const now = Date.now();
    const userData = rateLimitMap.get(fullKey) || { count: 0, lastReset: now };

    if (now - userData.lastReset > windowMs) {
        userData.count = 0;
        userData.lastReset = now;
    }

    if (userData.count >= limit) {
        return false;
    }

    userData.count++;
    rateLimitMap.set(fullKey, userData);
    return true;
}
