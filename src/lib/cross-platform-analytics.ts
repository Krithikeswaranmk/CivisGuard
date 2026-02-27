/**
 * Cross-Platform Analytics Engine
 * 
 * Unifies data from Google/YouTube, Instagram, and Twitter.
 * Normalizes signals into a single cross-platform behavioral profile.
 */

import { GoogleIntelligenceResult } from "./google-intelligence";
import { InstagramIntelligenceResult } from "./instagram-intelligence";
import { TwitterIntelligenceResult } from "./twitter-intelligence";
import { OsintReport } from "./osint-engine";

export interface UnifiedProfile {
    identity: {
        name: string;
        email?: string;
        avatar?: string;
        connectedPlatforms: string[];
    };
    metrics: {
        globalPrivacyScore: number;
        totalEngagementVolume: number;
        activityIntensity: number; // 0-100
        interestDiversity: number;  // 0-100
        publicVisibility: number;   // 0-100
    };
    temporal: {
        combinedHeatmap: number[][]; // 7x24
        activityTimeline: Array<{ date: string; count: number; platform: string }>;
        peakHour: number;
        peakDay: string;
        hourlyIntensity: number[]; // 24 hours of aggregated activity
        platformHourlyIntensity: Array<{ platform: string; data: number[] }>; // Intensity breakdown by platform
        circadianBalance: { day: number; night: number }; // Percentage 0-100
        digitalBreath: { gapHours: number; day: string }; // Longest inactivity window in last 7 days
        behavioralArchetypes: Array<{
            id: string;
            label: string;
            description: string;
            strength: number; // 0-100
        }>;
    };
    interests: {
        unifiedTags: string[];
        platformDistribution: Array<{ platform: string; percentage: number }>;
    };
    insights: Array<{
        platform: string;
        type: "safe" | "info" | "warning" | "danger";
        title: string;
        description: string;
    }>;
    osint?: {
        exposureRiskScore: number;
        visibilityScore: number;
        riskLevel: string;
        breachCount: number;
        breachRecords: any[];
        publicProfiles: any[];
        mentions: any[];
        archive?: any;
    };
    platformDetails: {
        google?: GoogleIntelligenceResult;
        instagram?: InstagramIntelligenceResult;
        twitter?: TwitterIntelligenceResult;
        osint?: OsintReport;
    };
    scannedAt: string;
}

export function unifyPlatformData(
    googleData: GoogleIntelligenceResult | null,
    instagramData: InstagramIntelligenceResult | null,
    twitterData: TwitterIntelligenceResult | null,
    osintData: OsintReport | null = null
): UnifiedProfile {
    // 1. Identity & Connections
    const connectedPlatforms = [];
    if (googleData) connectedPlatforms.push("google");
    if (instagramData) connectedPlatforms.push("instagram");
    if (twitterData) connectedPlatforms.push("twitter");
    if (osintData) connectedPlatforms.push("osint");

    const preferredName = googleData?.identity.name ||
        osintData?.identifiers.fullName ||
        instagramData?.profile?.username ||
        twitterData?.profile?.name ||
        "Anonymous User";

    // 2. Temporal Unification (Heatmap)
    const combinedHeatmap: number[][] = [];
    const hours = new Array(24).fill(0);
    const days = new Array(7).fill(0);

    const mergeHeat = (h: number[], d?: number[]) => {
        h.forEach((v, i) => hours[i] += v);
        if (d) d.forEach((v, i) => days[i] += v);
    };

    if (googleData) mergeHeat(googleData.temporalPatterns.activeHours, googleData.temporalPatterns.activeDays);
    if (instagramData) mergeHeat(instagramData.metrics.peakPostingHours);
    if (twitterData) mergeHeat(twitterData.metrics.activeHours);

    // Build the 7x24 grid
    for (let d = 0; d < 7; d++) {
        for (let h = 0; h < 24; h++) {
            // Simplified density calculation
            const val = Math.round((hours[h] || 0) * ((days[d] || 0) + 1) / (Math.max(...days, 1) + 1));
            combinedHeatmap.push([h, d, val]);
        }
    }

    // 3. Unified Interest Tags
    const tagMap: Record<string, number> = {};
    const addTags = (tags: string[] | { category: string; strength: number }[]) => {
        tags.forEach(t => {
            const name = typeof t === "string" ? t : t.category;
            tagMap[name] = (tagMap[name] || 0) + (typeof t === "string" ? 50 : t.strength);
        });
    };

    if (googleData) addTags(googleData.interestClusters);
    if (instagramData) addTags(instagramData.metrics.topHashtags);
    if (twitterData) addTags(twitterData.metrics.topKeywords);

    const unifiedTags = Object.entries(tagMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(e => e[0]);

    // 4. Global Metrics
    const googleWeight = googleData ? 1 : 0;
    const instaWeight = instagramData ? 1 : 0;
    const twitterWeight = twitterData ? 1 : 0;
    const totalPlatforms = googleWeight + instaWeight + twitterWeight || 1;

    // Privacy & Visibility Score Aggregation
    let gScore = googleData?.metrics.privacyScore ?? 100;
    let iScore = instagramData ? 70 : 100;
    let tScore = twitterData ? 60 : 100;
    let oScore = osintData ? (100 - osintData.metrics.exposureRiskScore) : 100;

    const globalPrivacyScore = Math.round((gScore * googleWeight + iScore * instaWeight + tScore * twitterWeight + oScore) / (totalPlatforms + (osintData ? 1 : 0)));

    const publicVisibility = Math.round(
        ((googleData?.youtube.channel?.subscriberCount || 0) > 100 ? 40 : 10) +
        (instagramData ? 20 : 0) +
        (twitterData ? 20 : 0) +
        (osintData ? osintData.metrics.visibilityScore * 0.4 : 0)
    );

    const ytEngagement = googleData ? (googleData.youtube.channel?.viewCount || 0) / 1000 : 0;
    const instaPosts = instagramData?.media.length || 0;
    const twitterPosts = twitterData?.tweets.length || 0;
    const totalEngagementVolume = Math.round(ytEngagement + instaPosts + twitterPosts);

    // Platform Distribution
    const totalPoints = (googleData?.youtube.subscriptions.length || 0) + (instagramData?.media.length || 0) + (twitterData?.tweets.length || 0) || 1;
    const platformDistribution = [
        { platform: "YouTube", percentage: Math.round(((googleData?.youtube.subscriptions.length || 0) / totalPoints) * 100) },
        { platform: "Instagram", percentage: Math.round(((instagramData?.media.length || 0) / totalPoints) * 100) },
        { platform: "Twitter", percentage: Math.round(((twitterData?.tweets.length || 0) / totalPoints) * 100) },
    ].filter(p => p.percentage > 0);

    // 5. Unified Insights
    const insights: UnifiedProfile["insights"] = [];
    if (googleData) googleData.insights.forEach(i => insights.push({ ...i, platform: "google" }));

    // Add custom multi-platform insights
    if (connectedPlatforms.length >= 3) {
        insights.push({
            platform: "all",
            type: "info",
            title: "Multi-Platform Identity established",
            description: "Your digital footprint spans 3 major platforms, creating a high-fidelity behavioral mirror."
        });
    }

    if (instagramData && instagramData.metrics.postFrequency > 5) {
        insights.push({
            platform: "instagram",
            type: "info",
            title: "High Instagram Velocity",
            description: `Posting ${instagramData.metrics.postFrequency} times per week on average.`
        });
    }

    if (twitterData && twitterData.metrics.tweetFrequency > 1) {
        insights.push({
            platform: "twitter",
            type: "info",
            title: "Active Twitter Expression",
            description: "Frequent public updates on Twitter contribute significantly to your public search visibility."
        });
    }

    if (osintData && osintData.breachRecords.length > 0) {
        insights.push({
            platform: "osint",
            type: "danger",
            title: `${osintData.breachRecords.length} Data Breaches Detected`,
            description: `Your identity has appeared in ${osintData.breachRecords.length} publicly known data leaks, increasing the risk of social engineering.`
        });
    }

    if (osintData && osintData.metrics.visibilityScore > 70) {
        insights.push({
            platform: "osint",
            type: "warning",
            title: "High Public Surface Visibility",
            description: "A large number of public mentions and social profiles were discovered across the indexed web."
        });
    }

    // 6. Behavioral Archetypes & Insights
    const peakHour = hours.indexOf(Math.max(...hours));
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const peakDay = dayNames[days.indexOf(Math.max(...days))];

    // Circadian Balance (Day: 6:00 to 18:00, Night: 18:00 to 6:00)
    const dayActivity = hours.slice(6, 18).reduce((a, b) => a + b, 0);
    const nightActivityGlobal = hours.slice(0, 6).reduce((a, b) => a + b, 0) + hours.slice(18, 24).reduce((a, b) => a + b, 0);
    const totalActivity = dayActivity + nightActivityGlobal || 1;
    const circadianBalance = {
        day: Math.round((dayActivity / totalActivity) * 100),
        night: Math.round((nightActivityGlobal / totalActivity) * 100)
    };

    // Digital Breath: Longest gap of 0 activity in the 7x24 heatmap
    let maxGap = 0;
    let currentGap = 0;
    let gapStartIdx = 0;
    let bestGapDayIdx = 1; // Default Mon

    // Flatten heatmap into 168 hours to find gap
    const flatActivity = combinedHeatmap.sort((a, b) => (a[1] * 24 + a[0]) - (b[1] * 24 + b[0])).map(d => d[2]);
    flatActivity.forEach((val, idx) => {
        if (val === 0) {
            currentGap++;
        } else {
            if (currentGap > maxGap) {
                maxGap = currentGap;
                bestGapDayIdx = Math.floor((idx - currentGap) / 24);
            }
            currentGap = 0;
        }
    });
    // check final gap
    if (currentGap > maxGap) {
        maxGap = currentGap;
        bestGapDayIdx = Math.floor((flatActivity.length - currentGap) / 24);
    }

    const digitalBreath = {
        gapHours: maxGap,
        day: dayNames[Math.max(0, Math.min(6, bestGapDayIdx))]
    };

    const archetypes: UnifiedProfile["temporal"]["behavioralArchetypes"] = [];

    // Night Owl (9pm - 3am)
    const nightActivity = hours.slice(21).reduce((a, b) => a + b, 0) + hours.slice(0, 4).reduce((a, b) => a + b, 0);
    const nightStrength = Math.round((nightActivity / (Math.max(...hours) * 6 || 1)) * 100);
    if (nightStrength > 60) {
        archetypes.push({
            id: "night_owl",
            label: "Night Owl",
            description: "Significant digital activity observed during late-night hours.",
            strength: Math.min(100, nightStrength)
        });
    }

    // Early Bird (5am - 9am)
    const morningActivity = hours.slice(5, 10).reduce((a, b) => a + b, 0);
    const morningStrength = Math.round((morningActivity / (Math.max(...hours) * 5 || 1)) * 100);
    if (morningStrength > 60) {
        archetypes.push({
            id: "early_bird",
            label: "Early Bird",
            description: "High engagement during sunrise and early morning periods.",
            strength: Math.min(100, morningStrength)
        });
    }

    // Weekend Warrior (Sat, Sun)
    const weekendActivity = days[0] + days[6];
    const weekdayAvg = days.slice(1, 6).reduce((a, b) => a + b, 0) / 5;
    if (weekendActivity > weekdayAvg * 2.5) {
        archetypes.push({
            id: "weekend_warrior",
            label: "Weekend Warrior",
            description: "Activity spikes significantly during weekends compared to work days.",
            strength: 85
        });
    }

    // Add generic Deep Worker if activity is spread but present in work hours
    const workHoursActivity = hours.slice(9, 18).reduce((a, b) => a + b, 0);
    if (workHoursActivity > (hours.reduce((a, b) => a + b, 0) * 0.5)) {
        archetypes.push({
            id: "deep_worker",
            label: "Deep Worker",
            description: "Concentrated activity patterns during standard global work hours.",
            strength: 75
        });
    }

    return {
        identity: {
            name: preferredName,
            email: googleData?.identity.email || osintData?.identifiers.email,
            avatar: googleData?.personalData.photoUrl || googleData?.identity.picture || twitterData?.profile?.profileImageUrl,
            connectedPlatforms
        },
        metrics: {
            globalPrivacyScore,
            totalEngagementVolume,
            activityIntensity: Math.min(100, (googleData?.metrics.activityScore || 0) + (instagramData ? 20 : 0) + (twitterData ? 20 : 0)),
            interestDiversity: Math.round(((googleData?.metrics.interestDiversity || 0) + (instagramData ? 30 : 0) + (twitterData ? 30 : 0)) / 1.5),
            publicVisibility: Math.round(((googleData?.youtube.channel?.subscriberCount || 0) > 100 ? 50 : 10) + (instagramData ? 20 : 0) + (twitterData ? 20 : 0))
        },
        temporal: {
            combinedHeatmap,
            activityTimeline: [
                ...(googleData?.temporalPatterns.activityTimeline.map(a => ({ date: a.date, count: a.count, platform: "youtube" })) || []),
                ...(instagramData?.media.map(m => ({ date: m.timestamp, count: 1, platform: "instagram" })) || []),
                ...(twitterData?.tweets.map(t => ({ date: t.createdAt, count: 1, platform: "twitter" })) || [])
            ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()),
            peakHour,
            peakDay,
            hourlyIntensity: hours,
            platformHourlyIntensity: [
                { platform: "YouTube", data: googleData?.temporalPatterns.activeHours || Array(24).fill(0) },
                { platform: "Instagram", data: instagramData?.metrics.peakPostingHours || Array(24).fill(0) },
                { platform: "Twitter", data: twitterData?.metrics.activeHours || Array(24).fill(0) }
            ],
            circadianBalance,
            digitalBreath,
            behavioralArchetypes: archetypes
        },
        interests: {
            unifiedTags,
            platformDistribution
        },
        insights,
        osint: osintData ? {
            exposureRiskScore: osintData.metrics.exposureRiskScore,
            visibilityScore: osintData.metrics.visibilityScore,
            riskLevel: osintData.metrics.riskLevel,
            breachCount: osintData.breachRecords.length,
            breachRecords: osintData.breachRecords,
            publicProfiles: osintData.publicProfiles,
            mentions: osintData.publicMentions,
            archive: osintData.archiveRecords
        } : undefined,
        platformDetails: {
            google: googleData || undefined,
            instagram: instagramData || undefined,
            twitter: twitterData || undefined,
            osint: osintData || undefined
        },
        scannedAt: new Date().toISOString()
    };
}
