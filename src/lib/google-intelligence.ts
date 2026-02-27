/**
 * Google Intelligence Module
 * 
 * Unified data fetching layer for Google ecosystem services.
 * All fetchers handle errors gracefully and return null on failure.
 * Only aggregated metadata is collected — no private content.
 */

// ═══════════════════════ TYPES ═══════════════════════

export interface GoogleIdentity {
    name: string;
    givenName?: string;
    familyName?: string;
    email: string;
    picture?: string;
    verified: boolean;
    locale?: string;
    googleId?: string;
}

export interface YouTubeChannel {
    title: string;
    description: string;
    customUrl?: string;
    publishedAt: string; // Channel creation date
    thumbnailUrl?: string;
    subscriberCount: number;
    viewCount: number;
    videoCount: number;
    hiddenSubscriberCount: boolean;
}

export interface YouTubeSubscription {
    channelTitle: string;
    channelId: string;
    description: string;
    thumbnailUrl?: string;
    publishedAt: string;
}

export interface YouTubeLikedVideo {
    title: string;
    channelTitle: string;
    categoryId: string;
    publishedAt: string;
    thumbnailUrl?: string;
}

export interface YouTubePlaylist {
    title: string;
    description: string;
    itemCount: number;
    publishedAt: string;
}

export interface YouTubeActivity {
    type: string; // "upload", "like", "subscription", "comment", etc.
    publishedAt: string;
    title?: string;
}

export interface PersonalDataExposure {
    hasPhoneNumbers: boolean;
    phoneCount: number;
    hasAddresses: boolean;
    addressCount: number;
    hasBirthday: boolean;
    hasOrganizations: boolean;
    organizationCount: number;
    hasUrls: boolean;
    urlCount: number;
    hasBiography: boolean;
    hasGender: boolean;
    hasPhotos: boolean;
    photoUrl?: string;
}

export interface TemporalPatterns {
    activeHours: number[];        // 24-slot array, each = activity count in that hour
    activeDays: number[];         // 7-slot array (Sun-Sat), each = activity count
    weeklyDensity: number[];      // past 52 weeks, each = activity count
    activityTimeline: Array<{ date: string; count: number; type: string }>;
}

export interface InterestCluster {
    category: string;
    strength: number; // 0-100
    source: string;   // "subscription" | "liked_video" | "activity"
    count: number;
}

export interface ServiceUsage {
    service: string;
    status: "connected" | "partial" | "unavailable";
    dataPoints: number;
    icon: string;
}

export interface DerivedMetrics {
    privacyScore: number;         // 0-100 (higher = more private)
    activityScore: number;        // 0-100 (how active across Google)
    engagementDepth: number;      // 0-100 (depth of YouTube engagement)
    interestDiversity: number;    // 0-100 (breadth of interests)
    accountLongevity: number;     // months since channel creation
    profileCompleteness: number;  // 0-100 (how many identity fields filled)
}

export interface Insight {
    type: "safe" | "warning" | "danger" | "info";
    title: string;
    description: string;
}

export interface GoogleIntelligenceResult {
    identity: GoogleIdentity;
    youtube: {
        channel: YouTubeChannel | null;
        subscriptions: YouTubeSubscription[];
        likedCategories: Array<{ category: string; count: number }>;
        playlists: YouTubePlaylist[];
        commentCount: number;
        activityTimeline: YouTubeActivity[];
        topSubscriptions: YouTubeSubscription[];
    };
    personalData: PersonalDataExposure;
    metrics: DerivedMetrics;
    insights: Insight[];
    temporalPatterns: TemporalPatterns;
    interestClusters: InterestCluster[];
    serviceUsage: ServiceUsage[];
    scannedAt: string;
}

// ═══════════════════════ YOUTUBE CATEGORY MAP ═══════════════════════

const YT_CATEGORIES: Record<string, string> = {
    "1": "Film & Animation", "2": "Autos & Vehicles", "10": "Music",
    "15": "Pets & Animals", "17": "Sports", "18": "Short Movies",
    "19": "Travel & Events", "20": "Gaming", "21": "Videoblogging",
    "22": "People & Blogs", "23": "Comedy", "24": "Entertainment",
    "25": "News & Politics", "26": "Howto & Style", "27": "Education",
    "28": "Science & Technology", "29": "Nonprofits & Activism",
    "30": "Movies", "31": "Anime/Animation", "32": "Action/Adventure",
    "33": "Classics", "34": "Comedy", "35": "Documentary",
    "36": "Drama", "37": "Family", "38": "Foreign",
    "39": "Horror", "40": "Sci-Fi/Fantasy", "41": "Thriller",
    "42": "Shorts", "43": "Shows", "44": "Trailers"
};

// ═══════════════════════ FETCHERS ═══════════════════════

async function safeFetch(url: string, accessToken: string): Promise<any | null> {
    try {
        const res = await fetch(url, {
            headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) return null;
        return res.json();
    } catch {
        return null;
    }
}

export async function fetchIdentity(accessToken: string): Promise<GoogleIdentity | null> {
    const data = await safeFetch("https://www.googleapis.com/oauth2/v2/userinfo", accessToken);
    if (!data) return null;
    return {
        name: data.name || "Unknown",
        givenName: data.given_name,
        familyName: data.family_name,
        email: data.email || "",
        picture: data.picture,
        verified: data.verified_email ?? false,
        locale: data.locale,
        googleId: data.id,
    };
}

export async function fetchYouTubeChannel(accessToken: string): Promise<YouTubeChannel | null> {
    const data = await safeFetch(
        "https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics,contentDetails,brandingSettings&mine=true",
        accessToken
    );
    if (!data?.items?.length) return null;
    const ch = data.items[0];
    return {
        title: ch.snippet?.title || "",
        description: ch.snippet?.description || "",
        customUrl: ch.snippet?.customUrl,
        publishedAt: ch.snippet?.publishedAt || "",
        thumbnailUrl: ch.snippet?.thumbnails?.medium?.url,
        subscriberCount: parseInt(ch.statistics?.subscriberCount || "0"),
        viewCount: parseInt(ch.statistics?.viewCount || "0"),
        videoCount: parseInt(ch.statistics?.videoCount || "0"),
        hiddenSubscriberCount: ch.statistics?.hiddenSubscriberCount ?? false,
    };
}

export async function fetchYouTubeSubscriptions(accessToken: string): Promise<YouTubeSubscription[]> {
    const subs: YouTubeSubscription[] = [];
    let pageToken = "";
    let pages = 0;

    while (pages < 5) { // Cap at 5 pages (250 subs)
        const url = `https://www.googleapis.com/youtube/v3/subscriptions?part=snippet&mine=true&maxResults=50${pageToken ? `&pageToken=${pageToken}` : ""}`;
        const data = await safeFetch(url, accessToken);
        if (!data?.items) break;

        for (const item of data.items) {
            subs.push({
                channelTitle: item.snippet?.title || "",
                channelId: item.snippet?.resourceId?.channelId || "",
                description: item.snippet?.description || "",
                thumbnailUrl: item.snippet?.thumbnails?.default?.url,
                publishedAt: item.snippet?.publishedAt || "",
            });
        }

        if (!data.nextPageToken) break;
        pageToken = data.nextPageToken;
        pages++;
    }

    return subs;
}

export async function fetchYouTubeLikedVideos(accessToken: string): Promise<YouTubeLikedVideo[]> {
    const liked: YouTubeLikedVideo[] = [];
    let pageToken = "";
    let pages = 0;

    while (pages < 3) { // Cap at 3 pages (150 videos)
        const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet&myRating=like&maxResults=50${pageToken ? `&pageToken=${pageToken}` : ""}`;
        const data = await safeFetch(url, accessToken);
        if (!data?.items) break;

        for (const item of data.items) {
            liked.push({
                title: item.snippet?.title || "",
                channelTitle: item.snippet?.channelTitle || "",
                categoryId: item.snippet?.categoryId || "",
                publishedAt: item.snippet?.publishedAt || "",
                thumbnailUrl: item.snippet?.thumbnails?.default?.url,
            });
        }

        if (!data.nextPageToken) break;
        pageToken = data.nextPageToken;
        pages++;
    }

    return liked;
}

export async function fetchYouTubePlaylists(accessToken: string): Promise<YouTubePlaylist[]> {
    const playlists: YouTubePlaylist[] = [];
    const data = await safeFetch(
        "https://www.googleapis.com/youtube/v3/playlists?part=snippet,contentDetails&mine=true&maxResults=50",
        accessToken
    );
    if (!data?.items) return playlists;

    for (const item of data.items) {
        playlists.push({
            title: item.snippet?.title || "",
            description: item.snippet?.description || "",
            itemCount: item.contentDetails?.itemCount || 0,
            publishedAt: item.snippet?.publishedAt || "",
        });
    }

    return playlists;
}

export async function fetchYouTubeActivities(accessToken: string): Promise<YouTubeActivity[]> {
    const activities: YouTubeActivity[] = [];
    let pageToken = "";
    let pages = 0;

    while (pages < 5) {
        const url = `https://www.googleapis.com/youtube/v3/activities?part=snippet,contentDetails&mine=true&maxResults=50${pageToken ? `&pageToken=${pageToken}` : ""}`;
        const data = await safeFetch(url, accessToken);
        if (!data?.items) break;

        for (const item of data.items) {
            activities.push({
                type: item.snippet?.type || "unknown",
                publishedAt: item.snippet?.publishedAt || "",
                title: item.snippet?.title,
            });
        }

        if (!data.nextPageToken) break;
        pageToken = data.nextPageToken;
        pages++;
    }

    return activities;
}

export async function fetchYouTubeCommentCount(accessToken: string): Promise<number> {
    // Get comments made by the authenticated user
    const data = await safeFetch(
        "https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&mine=true&maxResults=50",
        accessToken
    );
    if (!data) return 0;
    return data.pageInfo?.totalResults || data.items?.length || 0;
}

export async function fetchPeopleData(accessToken: string): Promise<PersonalDataExposure> {
    const defaults: PersonalDataExposure = {
        hasPhoneNumbers: false, phoneCount: 0,
        hasAddresses: false, addressCount: 0,
        hasBirthday: false, hasOrganizations: false, organizationCount: 0,
        hasUrls: false, urlCount: 0, hasBiography: false, hasGender: false,
        hasPhotos: false,
    };

    const data = await safeFetch(
        "https://people.googleapis.com/v1/people/me?personFields=names,emailAddresses,phoneNumbers,birthdays,genders,addresses,organizations,urls,biographies,photos",
        accessToken
    );
    if (!data) return defaults;

    return {
        hasPhoneNumbers: !!data.phoneNumbers?.length,
        phoneCount: data.phoneNumbers?.length || 0,
        hasAddresses: !!data.addresses?.length,
        addressCount: data.addresses?.length || 0,
        hasBirthday: !!data.birthdays?.length,
        hasOrganizations: !!data.organizations?.length,
        organizationCount: data.organizations?.length || 0,
        hasUrls: !!data.urls?.length,
        urlCount: data.urls?.length || 0,
        hasBiography: !!data.biographies?.length,
        hasGender: !!data.genders?.length,
        hasPhotos: !!data.photos?.length,
        photoUrl: data.photos?.find((p: any) => p.metadata?.primary)?.url || data.photos?.[0]?.url,
    };
}

// ═══════════════════════ ANALYTICS ENGINE ═══════════════════════

function computeTemporalPatterns(
    activities: YouTubeActivity[],
    subscriptions: YouTubeSubscription[],
    timezoneOffset: number = 0
): TemporalPatterns {
    const activeHours = new Array(24).fill(0);
    const activeDays = new Array(7).fill(0);
    const weeklyMap = new Map<string, number>();
    const timeline: Array<{ date: string; count: number; type: string }> = [];

    // Process all timestamped data
    const allEvents = [
        ...activities.map(a => ({ date: a.publishedAt, type: a.type })),
        ...subscriptions.map(s => ({ date: s.publishedAt, type: "subscription" })),
    ];

    for (const event of allEvents) {
        if (!event.date) continue;
        const d = new Date(event.date);
        if (isNaN(d.getTime())) continue;

        // Adjust for timezone offset (provided in minutes)
        // Add the offset to the UTC time to get local time
        const localDate = new Date(d.getTime() + (timezoneOffset * 60 * 1000));

        activeHours[localDate.getUTCHours()]++;
        activeDays[localDate.getUTCDay()]++;

        const weekKey = `${localDate.getUTCFullYear()}-W${Math.ceil((localDate.getUTCMonth() * 30 + localDate.getUTCDate()) / 7)}`;
        weeklyMap.set(weekKey, (weeklyMap.get(weekKey) || 0) + 1);

        const dateKey = localDate.toISOString().split('T')[0];
        const existing = timeline.find(t => t.date === dateKey && t.type === event.type);
        if (existing) {
            existing.count++;
        } else {
            timeline.push({ date: dateKey, count: 1, type: event.type });
        }
    }

    // Convert weekly map to array (last 52 weeks)
    const weeklyDensity = Array.from(weeklyMap.values()).slice(-52);
    while (weeklyDensity.length < 52) weeklyDensity.unshift(0);

    // Sort timeline chronologically
    timeline.sort((a, b) => a.date.localeCompare(b.date));

    return { activeHours, activeDays, weeklyDensity, activityTimeline: timeline };
}

function computeInterestClusters(
    subscriptions: YouTubeSubscription[],
    likedVideos: YouTubeLikedVideo[]
): InterestCluster[] {
    const clusters = new Map<string, { count: number; source: string }>();

    // From liked video categories
    for (const video of likedVideos) {
        const cat = YT_CATEGORIES[video.categoryId] || "Other";
        const existing = clusters.get(cat);
        if (existing) {
            existing.count++;
        } else {
            clusters.set(cat, { count: 1, source: "liked_video" });
        }
    }

    // From subscription channel descriptions (keyword extraction)
    const keywords = ["Gaming", "Music", "Tech", "Education", "Comedy", "News", "Sports", "Cooking", "Travel", "Science", "Art", "Fashion", "Fitness", "Finance", "Photography", "DIY"];
    for (const sub of subscriptions) {
        const text = `${sub.channelTitle} ${sub.description}`.toLowerCase();
        for (const kw of keywords) {
            if (text.includes(kw.toLowerCase())) {
                const existing = clusters.get(kw);
                if (existing) {
                    existing.count++;
                } else {
                    clusters.set(kw, { count: 1, source: "subscription" });
                }
            }
        }
    }

    // Convert to sorted array with strength scores
    const maxCount = Math.max(...Array.from(clusters.values()).map(c => c.count), 1);
    return Array.from(clusters.entries())
        .map(([category, data]) => ({
            category,
            strength: Math.round((data.count / maxCount) * 100),
            source: data.source,
            count: data.count,
        }))
        .sort((a, b) => b.strength - a.strength)
        .slice(0, 15); // Top 15 interests
}

function computeMetrics(
    identity: GoogleIdentity | null,
    channel: YouTubeChannel | null,
    personalData: PersonalDataExposure,
    subscriptions: YouTubeSubscription[],
    likedVideos: YouTubeLikedVideo[],
    activities: YouTubeActivity[],
    playlists: YouTubePlaylist[],
    commentCount: number,
    interestClusters: InterestCluster[]
): DerivedMetrics {
    // Privacy Score: how protected is personal data (higher = better)
    let privacyExposure = 0;
    if (identity?.email) privacyExposure += 10;
    if (identity?.picture) privacyExposure += 5;
    if (personalData.hasPhoneNumbers) privacyExposure += 25;
    if (personalData.hasAddresses) privacyExposure += 20;
    if (personalData.hasBirthday) privacyExposure += 10;
    if (channel && channel.videoCount > 0) privacyExposure += 15;
    if (channel && channel.subscriberCount > 100) privacyExposure += 10;
    if (personalData.hasUrls) privacyExposure += 5;
    const privacyScore = Math.max(5, 100 - privacyExposure);

    // Activity Score: how active across Google ecosystem
    const totalActivities = activities.length + subscriptions.length + likedVideos.length + commentCount + playlists.length;
    const activityScore = Math.min(100, Math.round(Math.log2(totalActivities + 1) * 15));

    // Engagement Depth: depth of YouTube usage
    let engagementRaw = 0;
    if (channel) engagementRaw += Math.min(30, channel.videoCount * 3);
    engagementRaw += Math.min(25, likedVideos.length);
    engagementRaw += Math.min(20, commentCount * 2);
    engagementRaw += Math.min(15, subscriptions.length / 5);
    engagementRaw += Math.min(10, playlists.length * 2);
    const engagementDepth = Math.min(100, engagementRaw);

    // Interest Diversity: breadth of interest categories
    const interestDiversity = Math.min(100, interestClusters.length * 12);

    // Account Longevity: months since channel creation
    let accountLongevity = 0;
    if (channel?.publishedAt) {
        const created = new Date(channel.publishedAt);
        const now = new Date();
        accountLongevity = Math.round((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24 * 30));
    }

    // Profile Completeness
    let completeParts = 0;
    let totalParts = 10;
    if (identity?.name) completeParts++;
    if (identity?.email) completeParts++;
    if (identity?.picture) completeParts++;
    if (identity?.verified) completeParts++;
    if (identity?.locale) completeParts++;
    if (channel) completeParts++;
    if (subscriptions.length > 0) completeParts++;
    if (likedVideos.length > 0) completeParts++;
    if (playlists.length > 0) completeParts++;
    if (activities.length > 0) completeParts++;
    const profileCompleteness = Math.round((completeParts / totalParts) * 100);

    return { privacyScore, activityScore, engagementDepth, interestDiversity, accountLongevity, profileCompleteness };
}

function generateInsights(
    identity: GoogleIdentity | null,
    channel: YouTubeChannel | null,
    personalData: PersonalDataExposure,
    subscriptions: YouTubeSubscription[],
    likedVideos: YouTubeLikedVideo[],
    activities: YouTubeActivity[],
    commentCount: number,
    interestClusters: InterestCluster[],
    metrics: DerivedMetrics
): Insight[] {
    const insights: Insight[] = [];

    // Identity insights
    if (identity?.verified) {
        insights.push({ type: "safe", title: "Email Verified", description: `Your email ${identity.email} is verified by Google, protecting against unauthorized access.` });
    }
    if (identity?.picture) {
        insights.push({ type: "info", title: "Profile Photo Public", description: "Your Google profile photo is publicly accessible via your Google profile URL." });
    }

    // YouTube insights
    if (channel) {
        const ageMonths = metrics.accountLongevity;
        if (ageMonths > 0) {
            const years = Math.floor(ageMonths / 12);
            const months = ageMonths % 12;
            insights.push({ type: "info", title: `YouTube Account: ${years > 0 ? `${years}y ` : ""}${months}m old`, description: `Your YouTube channel "${channel.title}" was created on ${new Date(channel.publishedAt).toLocaleDateString()}. Account age is a key digital maturity indicator.` });
        }
        if (channel.videoCount > 0) {
            insights.push({ type: "info", title: `${channel.videoCount} Videos Published`, description: `You've uploaded ${channel.videoCount} videos with ${channel.viewCount.toLocaleString()} total views and ${channel.subscriberCount.toLocaleString()} subscribers.` });
        } else {
            insights.push({ type: "safe", title: "No Public Videos", description: "You haven't published any videos, minimizing your content exposure on YouTube." });
        }
        if (channel.subscriberCount > 1000) {
            insights.push({ type: "warning", title: "Significant Public Following", description: `${channel.subscriberCount.toLocaleString()} subscribers means high public visibility. Review your channel description for personal information.` });
        }
    } else {
        insights.push({ type: "safe", title: "No YouTube Channel", description: "No active YouTube channel detected, meaning zero content exposure from this service." });
    }

    // Subscription insights
    if (subscriptions.length > 0) {
        insights.push({ type: "info", title: `${subscriptions.length} YouTube Subscriptions`, description: `Your subscription list reveals interest patterns across ${interestClusters.length} categories. This data helps map your digital interests.` });
    }

    // Liked videos
    if (likedVideos.length > 0) {
        insights.push({ type: "info", title: `${likedVideos.length} Liked Videos Analyzed`, description: "Your liked videos provide behavioral signals about content preferences and engagement patterns." });
    }

    // Comments
    if (commentCount > 0) {
        insights.push({ type: "info", title: `${commentCount}+ Comments Detected`, description: "Your YouTube comments are publicly visible and linked to your profile, contributing to your digital footprint." });
    }

    // Personal data exposure
    if (personalData.hasPhoneNumbers) {
        insights.push({ type: "danger", title: "Phone Number Exposed", description: `${personalData.phoneCount} phone number(s) found in your Google profile. This sensitive data could be used for social engineering.` });
    }
    if (personalData.hasAddresses) {
        insights.push({ type: "danger", title: "Physical Address Found", description: `${personalData.addressCount} address(es) linked to your Google account. This is high-risk personal data.` });
    }
    if (personalData.hasBirthday) {
        insights.push({ type: "warning", title: "Birthday in Profile", description: "Your date of birth is stored in Google. Combined with other data, it can be used for identity verification attacks." });
    }
    if (personalData.hasOrganizations) {
        insights.push({ type: "info", title: `${personalData.organizationCount} Organization(s) Linked`, description: "Workplace or educational organizations are connected to your profile, visible to Google services." });
    }

    // Activity pattern insights
    if (activities.length > 50) {
        insights.push({ type: "info", title: "High YouTube Activity", description: `${activities.length} recent activities detected. Your usage patterns are rich enough to derive behavioral insights.` });
    }

    // Overall assessment
    if (metrics.privacyScore >= 80) {
        insights.push({ type: "safe", title: "Strong Privacy Posture", description: "Your digital footprint is minimal with strong privacy protection across connected services." });
    } else if (metrics.privacyScore < 40) {
        insights.push({ type: "warning", title: "High Digital Exposure", description: "Significant personal data is exposed across your Google services. Review the risk items above." });
    }

    return insights;
}

function computeServiceUsage(
    identity: GoogleIdentity | null,
    channel: YouTubeChannel | null,
    personalData: PersonalDataExposure,
    subscriptions: YouTubeSubscription[],
    likedVideos: YouTubeLikedVideo[],
    activities: YouTubeActivity[],
    playlists: YouTubePlaylist[],
    commentCount: number
): ServiceUsage[] {
    const services: ServiceUsage[] = [];

    // Google Account
    let googlePoints = 0;
    if (identity?.name) googlePoints++;
    if (identity?.email) googlePoints++;
    if (identity?.picture) googlePoints++;
    if (identity?.verified) googlePoints++;
    if (identity?.locale) googlePoints++;
    services.push({
        service: "Google Account",
        status: identity ? "connected" : "unavailable",
        dataPoints: googlePoints,
        icon: "google"
    });

    // YouTube
    let ytPoints = 0;
    if (channel) ytPoints += 4; // channel stats
    ytPoints += subscriptions.length;
    ytPoints += likedVideos.length;
    ytPoints += playlists.length;
    ytPoints += activities.length;
    ytPoints += commentCount;
    services.push({
        service: "YouTube",
        status: channel ? "connected" : subscriptions.length > 0 ? "partial" : "unavailable",
        dataPoints: ytPoints,
        icon: "youtube"
    });

    // People API
    let peoplePoints = 0;
    if (personalData.hasPhoneNumbers) peoplePoints += personalData.phoneCount;
    if (personalData.hasAddresses) peoplePoints += personalData.addressCount;
    if (personalData.hasBirthday) peoplePoints++;
    if (personalData.hasOrganizations) peoplePoints += personalData.organizationCount;
    if (personalData.hasUrls) peoplePoints += personalData.urlCount;
    if (personalData.hasBiography) peoplePoints++;
    if (personalData.hasGender) peoplePoints++;
    services.push({
        service: "Personal Data",
        status: peoplePoints > 0 ? "connected" : "partial",
        dataPoints: peoplePoints,
        icon: "user"
    });

    return services;
}

// ═══════════════════════ MAIN ORCHESTRATOR ═══════════════════════

export async function runGoogleIntelligenceScan(
    accessToken: string,
    onProgress: (stage: string, progress: number) => void,
    timezoneOffset: number = 0
): Promise<GoogleIntelligenceResult> {
    // Stage 1: Identity
    onProgress("Reading your Google identity...", 5);
    const identity = await fetchIdentity(accessToken);

    // Stage 2: People API
    onProgress("Checking personal data exposure...", 12);
    const personalData = await fetchPeopleData(accessToken);

    // Stage 3: YouTube Channel
    onProgress("Scanning YouTube channel...", 20);
    const channel = await fetchYouTubeChannel(accessToken);

    // Stage 4: Subscriptions
    onProgress("Analyzing YouTube subscriptions...", 30);
    const subscriptions = await fetchYouTubeSubscriptions(accessToken);

    // Stage 5: Liked Videos
    onProgress("Mapping content preferences...", 42);
    const likedVideos = await fetchYouTubeLikedVideos(accessToken);

    // Stage 6: Playlists
    onProgress("Reading playlist data...", 52);
    const playlists = await fetchYouTubePlaylists(accessToken);

    // Stage 7: Activities
    onProgress("Extracting activity timeline...", 60);
    const activities = await fetchYouTubeActivities(accessToken);

    // Stage 8: Comments
    onProgress("Counting engagement signals...", 68);
    const commentCount = await fetchYouTubeCommentCount(accessToken);

    // Stage 9: Compute analytics
    onProgress("Computing interest clusters...", 75);
    const interestClusters = computeInterestClusters(subscriptions, likedVideos);

    onProgress("Analyzing temporal patterns...", 82);
    const temporalPatterns = computeTemporalPatterns(activities, subscriptions, timezoneOffset);

    onProgress("Calculating behavioral metrics...", 88);
    const metrics = computeMetrics(identity, channel, personalData, subscriptions, likedVideos, activities, playlists, commentCount, interestClusters);

    onProgress("Generating personalized insights...", 93);
    const insights = generateInsights(identity, channel, personalData, subscriptions, likedVideos, activities, commentCount, interestClusters, metrics);

    onProgress("Building service usage map...", 96);
    const serviceUsage = computeServiceUsage(identity, channel, personalData, subscriptions, likedVideos, activities, playlists, commentCount);

    // Build liked category aggregation
    const categoryMap = new Map<string, number>();
    for (const video of likedVideos) {
        const cat = YT_CATEGORIES[video.categoryId] || "Other";
        categoryMap.set(cat, (categoryMap.get(cat) || 0) + 1);
    }
    const likedCategories = Array.from(categoryMap.entries())
        .map(([category, count]) => ({ category, count }))
        .sort((a, b) => b.count - a.count);

    // Top subscriptions (first 8)
    const topSubscriptions = subscriptions.slice(0, 8);

    onProgress("Scan complete!", 100);

    return {
        identity: identity || { name: "Unknown", email: "", verified: false },
        youtube: {
            channel,
            subscriptions,
            likedCategories,
            playlists,
            commentCount,
            activityTimeline: activities,
            topSubscriptions,
        },
        personalData,
        metrics,
        insights,
        temporalPatterns,
        interestClusters,
        serviceUsage,
        scannedAt: new Date().toISOString(),
    };
}
