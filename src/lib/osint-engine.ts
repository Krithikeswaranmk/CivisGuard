/**
 * OSINT Intelligence Engine
 * 
 * Analyzes publicly accessible information (Open Source Intelligence).
 * Gathers data from indexed sources, breaches, and social discovery.
 */

// ═══════════════════════ TYPES ═══════════════════════

export interface BreachRecord {
    name: string;
    domain?: string;
    date: string;
    description: string;
    exposedData: string[];
    severity: "low" | "moderate" | "high" | "critical";
}

export interface PublicProfile {
    platform: string;
    username: string;
    url: string;
    displayName?: string;
    bio?: string;
    confidence: number; // 0-100
    visibilityIndex: number; // 0-100
}

export interface PublicMention {
    type: "news" | "blog" | "forum" | "archive" | "paste" | "other";
    title: string;
    snippet: string;
    url: string;
    date?: string;
}

export interface DomainIntel {
    domain: string;
    registrar?: string;
    ageYears?: number;
    creationDate?: string;
    server?: string;
    exposureFlags: string[];
}

export interface ArchiveRecord {
    snapshotCount: number;
    firstSeen?: string;
    lastSeen?: string;
    frequency: "rare" | "occasional" | "frequent";
}

export interface OsintMetrics {
    exposureRiskScore: number; // 0-100
    visibilityScore: number; // 0-100
    riskLevel: "low" | "moderate" | "high" | "critical";
}

export interface OsintReport {
    identifiers: {
        email?: string;
        fullName?: string;
        handles: string[];
        phone?: string;
        domain?: string;
    };
    publicProfiles: PublicProfile[];
    breachRecords: BreachRecord[];
    publicMentions: PublicMention[];
    archiveRecords: ArchiveRecord | null;
    domainIntelligence: DomainIntel | null;
    metrics: OsintMetrics;
    scannedAt: string;
}

// ═══════════════════════ MOCK DATA HELPERS ═══════════════════════
// Since we don't have all live API keys in this environment, 
// we implement robust simulated fetchers for demo purposes.

const SIMULATED_DELAY = 800;

// ═══════════════════════ MODULES ═══════════════════════

/**
 * Checks for email appearances in breach databases (Have I Been Pwned)
 */
async function checkBreaches(email?: string): Promise<BreachRecord[]> {
    if (!email) return [];

    const apiKey = process.env.HIBP_API_KEY;
    if (!apiKey || apiKey === "DUMMY_HIBP_API_KEY") {
        console.warn("[OSINT] No HIBP API key found, skipping real breach search.");
        return [];
    }

    console.log(`[OSINT] Querying HIBP for ${email}...`);

    try {
        const response = await fetch(`https://haveibeenpwned.com/api/v3/breachedaccount/${encodeURIComponent(email)}?truncateResponse=false`, {
            headers: {
                "hibp-api-key": apiKey,
                "User-Agent": "CivisGuard-Identity-Intelligence"
            }
        });

        if (response.status === 404) return []; // Not found means clean!
        if (!response.ok) throw new Error(`HIBP Error: ${response.status}`);

        const data = await response.json();
        return data.map((b: any) => ({
            name: b.Name,
            domain: b.Domain,
            date: b.BreachDate,
            description: b.Description.replace(/<[^>]*>?/gm, ''), // Strip HTML
            exposedData: b.DataClasses,
            severity: b.IsSensitive ? "critical" : (b.DataClasses.length > 5 ? "high" : "moderate")
        }));
    } catch (error) {
        console.error("[OSINT] Breach check failed:", error);
        return [];
    }
}

/**
 * Normalizes a URL to prevent duplication (matches protocol, strips trailing slashes/params)
 */
function normalizeUrl(url: string): string {
    try {
        const u = new URL(url);
        return (u.hostname + u.pathname).replace(/\/$/, "").toLowerCase();
    } catch {
        return url.toLowerCase().replace(/\/$/, "");
    }
}

async function verifyProfileFingerprint(url: string, platform: string): Promise<boolean> {
    try {
        const response = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36" } });
        if (!response.ok && response.status !== 200) return false;

        const text = (await response.text()).toLowerCase();

        // Anti-False-Positive Logic: Check for platform-specific "Not Found" signatures
        if (platform === "Reddit" && text.includes("nobody on reddit goes by that name")) return false;
        if (platform === "Instagram" && (text.includes("is not available") || text.includes("page not found"))) return false;
        if (platform === "Pinterest" && (text.includes("user not found") || text.includes("page not found"))) return false;
        if (platform === "Twitter" && (text.includes("this account doesn’t exist") || text.includes("page not found"))) return false;

        return true;
    } catch {
        return false;
    }
}

async function discoverSocialProfiles(
    handle: string,
    fullName?: string,
    email?: string,
    phone?: string
): Promise<PublicProfile[]> {
    const cleanHandle = handle.replace(/^@/, '').trim();
    console.log(`[OSINT] Forensic scan for ${cleanHandle}${fullName ? ` (${fullName})` : ""}...`);

    let verifiedProfiles: PublicProfile[] = [];
    const apiKey = process.env.SERPER_API_KEY;

    // 1. Candidate Platform Patterns
    const candidates = [
        { platform: "GitHub", url: `https://github.com/${cleanHandle}`, visibilityIndex: 70 },
        { platform: "Reddit", url: `https://www.reddit.com/user/${cleanHandle}`, visibilityIndex: 65 },
        { platform: "Twitter", url: `https://twitter.com/${cleanHandle}`, visibilityIndex: 80 },
        { platform: "Instagram", url: `https://www.instagram.com/${cleanHandle}/`, visibilityIndex: 85 },
        { platform: "Pinterest", url: `https://www.pinterest.com/${cleanHandle}/`, visibilityIndex: 60 },
        { platform: "Linktree", url: `https://linktr.ee/${cleanHandle}`, visibilityIndex: 50 },
        { platform: "Letterboxd", url: `https://letterboxd.com/${cleanHandle}/`, visibilityIndex: 40 },
    ];

    // 2. Search-Based Discovery (Heuristic)
    const searchQueries = [
        fullName && cleanHandle ? `"${fullName}" ${cleanHandle}` : null,
        fullName ? `"${fullName}" site:linkedin.com` : null,
        fullName ? `"${fullName}" site:pinterest.com` : null,
        email ? `"${email}" social profile` : null,
        cleanHandle ? `"${cleanHandle}" site:instagram.com` : null
    ].filter(Boolean) as string[];

    if (apiKey && apiKey !== "DUMMY_SERPER_API_KEY" && searchQueries.length > 0) {
        try {
            const searchResults = await Promise.all(searchQueries.map(async q => {
                const response = await fetch("https://google.serper.dev/search", {
                    method: "POST",
                    headers: { "X-API-KEY": apiKey, "Content-Type": "application/json" },
                    body: JSON.stringify({ q, num: 4 }),
                });
                return response.json();
            }));

            for (const data of searchResults) {
                if (data.organic) {
                    for (const item of data.organic) {
                        const url = item.link;
                        const lowerUrl = url.toLowerCase();
                        let platform = "";

                        if (lowerUrl.includes("github.com")) platform = "GitHub";
                        else if (lowerUrl.includes("reddit.com")) platform = "Reddit";
                        else if (lowerUrl.includes("linkedin.com")) platform = "LinkedIn";
                        else if (lowerUrl.includes("twitter.com") || lowerUrl.includes("x.com")) platform = "Twitter";
                        else if (lowerUrl.includes("instagram.com")) platform = "Instagram";
                        else if (lowerUrl.includes("pinterest.com")) platform = "Pinterest";
                        else if (lowerUrl.includes("medium.com")) platform = "Medium";
                        else if (lowerUrl.includes("linktr.ee")) platform = "Linktree";

                        if (platform) {
                            let confidence = 40; // Base if found in organic search
                            const titleLower = item.title.toLowerCase();
                            const snippetLower = item.snippet.toLowerCase();

                            // STRENGTHENED SCORING
                            if (fullName) {
                                const nameParts = fullName.toLowerCase().split(' ');
                                const foundName = nameParts.every(part => titleLower.includes(part) || snippetLower.includes(part));

                                if (foundName) confidence += 50; // Major boost for name match
                                else if (fullName && !titleLower.includes(fullName.toLowerCase().split(' ')[0])) {
                                    confidence -= 40; // Major penalty for different name
                                }
                            }

                            if (cleanHandle && url.toLowerCase().includes(cleanHandle.toLowerCase())) {
                                confidence += 20;
                            }

                            if (confidence >= 55) {
                                // FINAL DEEP PULSE VERIFICATION
                                const isReal = await verifyProfileFingerprint(url, platform);
                                if (isReal) {
                                    verifiedProfiles.push({
                                        platform,
                                        username: cleanHandle || fullName || "user",
                                        url,
                                        displayName: item.title,
                                        confidence: Math.min(99, Math.max(0, confidence)),
                                        visibilityIndex: 60
                                    });
                                }
                            }
                        }
                    }
                }
            }
        } catch (error) {
            console.error("[OSINT] Search discovery failed:", error);
        }
    }

    // 3. Pattern-based Fallback (For platforms not indexed well)
    const existingPlatforms = new Set(verifiedProfiles.map(p => p.platform));
    const fallbackChecks = candidates
        .filter(c => !existingPlatforms.has(c.platform))
        .map(async (c) => {
            const isReal = await verifyProfileFingerprint(c.url, c.platform);
            if (isReal) {
                // Without name verification, pattern match is only 60% confident max
                verifiedProfiles.push({
                    platform: c.platform,
                    username: cleanHandle,
                    url: c.url,
                    confidence: fullName ? 55 : 65,
                    visibilityIndex: c.visibilityIndex
                });
            }
        });

    await Promise.all(fallbackChecks);

    // 4. De-duplication
    const finalMap = new Map<string, PublicProfile>();
    verifiedProfiles.forEach(p => {
        const norm = normalizeUrl(p.url);
        const key = `${p.platform}:${norm}`;
        const existing = finalMap.get(key);
        if (!existing || p.confidence > existing.confidence) finalMap.set(key, p);
    });

    return Array.from(finalMap.values()).sort((a, b) => b.confidence - a.confidence);
}

/**
 * Searches for mentions in indexed data using Serper API (Google Search)
 */
async function searchPublicMentions(fullName?: string, handle?: string, email?: string): Promise<PublicMention[]> {
    const query = [fullName, handle, email].filter(Boolean).join(" ");
    console.log(`[OSINT] Aggregating indexed mentions for query: ${query}...`);

    const apiKey = process.env.SERPER_API_KEY;
    if (!apiKey || apiKey === "DUMMY_SERPER_API_KEY") {
        console.warn("[OSINT] No Serper API key found, skipping real mentions search.");
        return [];
    }

    try {
        const response = await fetch("https://google.serper.dev/search", {
            method: "POST",
            headers: {
                "X-API-KEY": apiKey,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ q: query, num: 5 }),
        });

        const data = await response.json();
        const mentions: PublicMention[] = [];

        if (data.organic && Array.isArray(data.organic)) {
            data.organic.forEach((item: any) => {
                mentions.push({
                    type: "blog", // Serper doesn't strictly categorize, default to blog
                    title: item.title,
                    snippet: item.snippet,
                    url: item.link,
                    date: item.date || undefined
                });
            });
        }

        return mentions;
    } catch (error) {
        console.error("[OSINT] Serper API error:", error);
        return [];
    }
}

/**
 * Checks for historical snapshots
 */
async function checkArchiveStatus(handle?: string, domain?: string): Promise<ArchiveRecord | null> {
    if (!handle && !domain) return null;

    await new Promise(r => setTimeout(r, SIMULATED_DELAY));

    return {
        snapshotCount: 12 + Math.floor(Math.random() * 50),
        firstSeen: "2018-06-12",
        lastSeen: new Date().toISOString().split('T')[0],
        frequency: "occasional"
    };
}

/**
 * Fetches domain registration metadata
 */
async function checkDomainIntelligence(domain?: string): Promise<DomainIntel | null> {
    if (!domain) return null;

    console.log(`[OSINT] Querying domain intelligence for ${domain}...`);
    await new Promise(r => setTimeout(r, SIMULATED_DELAY));

    return {
        domain: domain.toUpperCase(),
        registrar: "GoDaddy.com, LLC",
        ageYears: 5,
        creationDate: "2019-02-14",
        server: "Cloudflare",
        exposureFlags: ["Public WHOIS Info", "Old DNS Record"]
    };
}

// ═══════════════════════ ANALYTICS LOGIC ═══════════════════════

function calculateRisk(breaches: BreachRecord[], visibility: number): OsintMetrics {
    let riskScore = 0;

    // Breach Weight
    breaches.forEach(b => {
        if (b.severity === "critical") riskScore += 30;
        else if (b.severity === "high") riskScore += 20;
        else if (b.severity === "moderate") riskScore += 10;
        else riskScore += 5;
    });

    // Visibility Weight
    riskScore += (visibility / 10);

    riskScore = Math.min(100, riskScore);

    let level: "low" | "moderate" | "high" | "critical" = "low";
    if (riskScore > 75) level = "critical";
    else if (riskScore > 50) level = "high";
    else if (riskScore > 25) level = "moderate";

    return {
        exposureRiskScore: riskScore,
        visibilityScore: visibility,
        riskLevel: level
    };
}

// ═══════════════════════ MAIN ORCHESTRATOR ═══════════════════════

export async function runOsintScan(
    inputs: {
        email?: string;
        fullName?: string;
        handle?: string;
        phone?: string;
        domain?: string;
    },
    onProgress: (stage: string, progress: number) => void
): Promise<OsintReport> {

    const { email, fullName, handle, phone, domain } = inputs;
    const handles = handle ? handle.split(',').map(h => h.trim().replace(/^@/, '')) : [];

    // Stage 1: Initial Discovery
    onProgress("Searching indexed sources...", 10);
    const mentionsPromise = searchPublicMentions(fullName, handles[0], email);

    // Stage 2: Breach Detect
    onProgress("Checking breach databases...", 30);
    const breachesPromise = checkBreaches(email);

    // Stage 3: Social Discovery
    onProgress("Correlating public identities...", 50);
    const profilesPromises = handles.map(h => discoverSocialProfiles(h, fullName, email, phone));

    // Stage 4: Network & Archives
    onProgress("Mapping associated assets...", 70);
    const domainPromise = checkDomainIntelligence(domain);
    const archivePromise = checkArchiveStatus(handles[0], domain);

    // Wait for all
    const [mentions, breaches, profileSets, domainIntel, archive] = await Promise.all([
        mentionsPromise,
        breachesPromise,
        Promise.all(profilesPromises),
        domainPromise,
        archivePromise
    ]);

    const publicProfiles = profileSets.flat();

    // Stage 5: Scoring
    onProgress("Generating exposure report...", 90);

    const avgVisibility = publicProfiles.length > 0
        ? publicProfiles.reduce((acc, p) => acc + p.visibilityIndex, 0) / publicProfiles.length
        : (mentions.length > 0 ? 30 : 5);

    const metrics = calculateRisk(breaches, Math.round(avgVisibility));

    onProgress("OSINT Scan complete!", 100);

    return {
        identifiers: {
            email,
            fullName,
            handles,
            phone,
            domain
        },
        publicProfiles,
        breachRecords: breaches,
        publicMentions: mentions,
        archiveRecords: archive,
        domainIntelligence: domainIntel,
        metrics,
        scannedAt: new Date().toISOString()
    };
}
