/**
 * Instagram Intelligence Module
 * 
 * Data fetching for Instagram Basic Display API.
 * Collects profile metadata and media engagement signals.
 */

export interface InstagramProfile {
    username: string;
    accountType: string;
    mediaCount: number;
    id: string;
}

export interface InstagramMedia {
    id: string;
    caption?: string;
    mediaType: string;
    mediaUrl: string;
    permalink: string;
    timestamp: string;
}

export interface InstagramIntelligenceResult {
    profile: InstagramProfile | null;
    media: InstagramMedia[];
    metrics: {
        postFrequency: number; // posts per week
        topHashtags: string[];
        peakPostingHours: number[];
        contentDistribution: { photo: number; video: number; carousel: number };
    };
}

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

export async function fetchInstagramProfile(accessToken: string): Promise<InstagramProfile | null> {
    const data = await safeFetch("https://graph.instagram.com/me?fields=id,username,account_type,media_count", accessToken);
    if (!data) return null;
    return {
        id: data.id,
        username: data.username,
        accountType: data.account_type,
        mediaCount: data.media_count || 0
    };
}

export async function fetchInstagramMedia(accessToken: string): Promise<InstagramMedia[]> {
    const media: InstagramMedia[] = [];
    const data = await safeFetch("https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,permalink,timestamp", accessToken);
    if (!data?.data) return media;

    for (const item of data.data) {
        media.push({
            id: item.id,
            caption: item.caption,
            mediaType: item.media_type,
            mediaUrl: item.media_url,
            permalink: item.permalink,
            timestamp: item.timestamp
        });
    }
    return media;
}

export function analyzeInstagramData(
    profile: InstagramProfile | null,
    media: InstagramMedia[],
    timezoneOffset: number = 0
): InstagramIntelligenceResult {
    const hours = new Array(24).fill(0);
    const hashtags: Record<string, number> = {};
    const distribution = { photo: 0, video: 0, carousel: 0 };

    media.forEach(item => {
        // Temporal pattern
        const date = new Date(item.timestamp);
        const localDate = new Date(date.getTime() + (timezoneOffset * 60 * 1000));
        hours[localDate.getUTCHours()]++;

        // Content type
        if (item.mediaType === "IMAGE") distribution.photo++;
        else if (item.mediaType === "VIDEO") distribution.video++;
        else if (item.mediaType === "CAROUSEL_ALBUM") distribution.carousel++;

        // Hashtags extraction
        if (item.caption) {
            const matches = item.caption.match(/#[a-zA-Z0-9_]+/g);
            if (matches) {
                matches.forEach(tag => {
                    const t = tag.toLowerCase();
                    hashtags[t] = (hashtags[t] || 0) + 1;
                });
            }
        }
    });

    const topHashtags = Object.entries(hashtags)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(e => e[0]);

    // Frequency (posts per week avg based on first/last media)
    let postFrequency = 0;
    if (media.length > 1) {
        const first = new Date(media[media.length - 1].timestamp).getTime();
        const last = new Date(media[0].timestamp).getTime();
        const diffWeeks = Math.max(1, (last - first) / (1000 * 60 * 60 * 24 * 7));
        postFrequency = Math.round((media.length / diffWeeks) * 10) / 10;
    }

    return {
        profile,
        media,
        metrics: {
            postFrequency,
            topHashtags,
            peakPostingHours: hours,
            contentDistribution: distribution
        }
    };
}

export async function runInstagramIntelligenceScan(
    accessToken: string,
    timezoneOffset: number = 0
): Promise<InstagramIntelligenceResult> {
    const profile = await fetchInstagramProfile(accessToken);
    const media = await fetchInstagramMedia(accessToken);
    return analyzeInstagramData(profile, media, timezoneOffset);
}
