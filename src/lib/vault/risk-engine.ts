export class VaultRiskEngine {
    /**
     * Calculates entropy bits of a password.
     */
    static calculateEntropy(password: string): number {
        if (!password) return 0;
        let charsetSize = 0;
        if (/[a-z]/.test(password)) charsetSize += 26;
        if (/[A-Z]/.test(password)) charsetSize += 26;
        if (/[0-9]/.test(password)) charsetSize += 10;
        if (/[^a-zA-Z0-9]/.test(password)) charsetSize += 33;

        if (charsetSize === 0) return 0;
        return Math.floor(password.length * Math.log2(charsetSize));
    }

    /**
     * Checks if a password has been breached using HaveIBeenPwned k-anonymity API.
     * Returns the number of times it appeared in breaches.
     */
    static async checkBreach(password: string): Promise<number> {
        const hashBuffer = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        const hashHex = hashArray.map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();

        const prefix = hashHex.substring(0, 5);
        const suffix = hashHex.substring(5);

        try {
            const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
            const text = await response.text();
            const lines = text.split("\r\n");

            for (const line of lines) {
                const [h, count] = line.split(":");
                if (h.trim() === suffix) {
                    return parseInt(count);
                }
            }
            return 0;
        } catch (error) {
            console.error("[VaultRiskEngine] Breach detection failed:", error);
            return 0;
        }
    }

    /**
     * Calculates a health score (0-100) for a credential.
     */
    static calculateHealthScore(params: {
        entropy: number,
        ageInDays: number,
        isBreached: boolean,
        has2FA: boolean,
        policyRiskScore?: number
    }): number {
        let score = 100;

        // Entropy impact
        if (params.entropy < 40) score -= 40; // Very weak
        else if (params.entropy < 60) score -= 20; // Weak
        else if (params.entropy < 80) score -= 5; // Moderate

        // Age impact
        if (params.ageInDays > 180) score -= 15;
        else if (params.ageInDays > 90) score -= 5;

        // Breach impact
        if (params.isBreached) score -= 70;

        // 2FA bonus
        if (params.has2FA) score += 10;

        // Policy Risk impact (mapped from 0-10 to 0-40)
        if (params.policyRiskScore) {
            score -= (params.policyRiskScore * 4);
        }

        return Math.max(0, Math.min(100, score));
    }

    /**
     * Provides actionable security recommendations based on credential state.
     */
    static getRecommendations(params: {
        entropy: number,
        ageInDays: number,
        isBreached: boolean,
        has2FA: boolean
    }): string[] {
        const tips: string[] = [];

        if (params.isBreached) {
            tips.push("CRITICAL: Password found in a data breach. Change it immediately.");
        }

        if (params.entropy < 60) {
            tips.push("Increase length and use a mix of symbols, numbers, and case-sensitive letters.");
        } else if (params.entropy < 80) {
            tips.push("Consider making this password longer (16+ characters) for elite-level protection.");
        }

        if (params.ageInDays > 90) {
            tips.push("This password is getting old. Regular rotation (every 90 days) reduces exposure risk.");
        }

        if (!params.has2FA) {
            tips.push("Enable 2FA on this service to add an extra layer of defense beyond the password.");
        }

        if (tips.length === 0) {
            tips.push("Perfect posture. Maintain this standard for all your credentials.");
        }

        return tips;
    }
}
