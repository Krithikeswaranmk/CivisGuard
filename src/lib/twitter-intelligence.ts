/**
 * Twitter (X) Intelligence Module
 * 
 * Data fetching for Twitter v2 API.
 * Collects profile metadata and recent tweet signals.
 */

export interface TwitterProfile {
    id: string;
    name: string;
    username: string;
    description?: string;
    profileImageUrl?: string;
    metrics: {
        followersCount: number;
        followingCount: number;
        tweetCount: number;
    };
}

export interface TweetMetadata {
    id: string;
    text: string;
    createdAt: string;
    publicMetrics: {
        retweetCount: number;
        replyCount: number;
        likeCount: number;
    };
}

export interface TwitterIntelligenceResult {
    profile: TwitterProfile | null;
    tweets: TweetMetadata[];
    metrics: {
        tweetFrequency: number; // tweets per day
        engagementRate: number;
        topKeywords: string[];
        activeHours: number[];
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

export async function fetchTwitterProfile(accessToken: string): Promise<TwitterProfile | null> {
    const data = await safeFetch("https://api.twitter.com/2/users/me?user.fields=description,profile_image_url,public_metrics", accessToken);
    if (!data?.data) return null;
    const u = data.data;
    return {
        id: u.id,
        name: u.name,
        username: u.username,
        description: u.description,
        profileImageUrl: u.profile_image_url,
        metrics: {
            followersCount: u.public_metrics.followers_count,
            followingCount: u.public_metrics.following_count,
            tweetCount: u.public_metrics.tweet_count
        }
    };
}

export async function fetchTwitterTweets(accessToken: string, twitterUserId: string): Promise<TweetMetadata[]> {
    const tweets: TweetMetadata[] = [];
    const data = await safeFetch(`https://api.twitter.com/2/users/${twitterUserId}/tweets?max_results=50&tweet.fields=created_at,public_metrics`, accessToken);
    if (!data?.data) return tweets;

    for (const item of data.data) {
        tweets.push({
            id: item.id,
            text: item.text,
            createdAt: item.created_at,
            publicMetrics: {
                retweetCount: item.public_metrics.retweet_count,
                replyCount: item.public_metrics.reply_count,
                likeCount: item.public_metrics.like_count
            }
        });
    }
    return tweets;
}

export function analyzeTwitterData(
    profile: TwitterProfile | null,
    tweets: TweetMetadata[],
    timezoneOffset: number = 0
): TwitterIntelligenceResult {
    const hours = new Array(24).fill(0);
    const keywords: Record<string, number> = {};
    let totalLikes = 0;

    tweets.forEach(tweet => {
        const date = new Date(tweet.createdAt);
        const localDate = new Date(date.getTime() + (timezoneOffset * 60 * 1000));
        hours[localDate.getUTCHours()]++;
        totalLikes += tweet.publicMetrics.likeCount;

        // Simple keyword extractions (over 4 chars)
        const words = tweet.text.split(/\s+/);
        words.forEach(word => {
            const w = word.toLowerCase().replace(/[^a-z]/g, "");
            if (w.length > 4) {
                keywords[w] = (keywords[w] || 0) + 1;
            }
        });
    });

    const topKeywords = Object.entries(keywords)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(e => e[0]);

    let tweetFrequency = 0;
    if (tweets.length > 1) {
        const first = new Date(tweets[tweets.length - 1].createdAt).getTime();
        const last = new Date(tweets[0].createdAt).getTime();
        const diffDays = Math.max(1, (last - first) / (1000 * 60 * 60 * 24));
        tweetFrequency = Math.round((tweets.length / diffDays) * 10) / 10;
    }

    const engagementRate = tweets.length > 0 ? totalLikes / tweets.length : 0;

    return {
        profile,
        tweets,
        metrics: {
            tweetFrequency,
            engagementRate,
            topKeywords,
            activeHours: hours
        }
    };
}

export async function runTwitterIntelligenceScan(
    accessToken: string,
    timezoneOffset: number = 0
): Promise<TwitterIntelligenceResult> {
    const profile = await fetchTwitterProfile(accessToken);
    if (!profile) return { profile: null, tweets: [], metrics: { tweetFrequency: 0, engagementRate: 0, topKeywords: [], activeHours: new Array(24).fill(0) } };
    const tweets = await fetchTwitterTweets(accessToken, profile.id);
    return analyzeTwitterData(profile, tweets, timezoneOffset);
}
