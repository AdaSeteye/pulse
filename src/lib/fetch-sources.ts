import { analyzeSentiment } from "./sentiment";
import type { SourceItem } from "./types";

const REDDIT_USER_AGENT = "ConsensusPulse/1.0";

async function fetchReddit(query: string): Promise<SourceItem[]> {
  const clientId = process.env.NEXT_PUBLIC_REDDIT_CLIENT_ID;
  const clientSecret = process.env.NEXT_PUBLIC_REDDIT_CLIENT_SECRET;
  if (!clientId || !clientSecret) return [];

  const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const tokenRes = await fetch("https://www.reddit.com/api/v1/access_token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) return [];

  const searchRes = await fetch(
    `https://oauth.reddit.com/search?q=${encodeURIComponent(query)}&sort=relevance&limit=15`,
    {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        "User-Agent": REDDIT_USER_AGENT,
      },
    }
  );
  const data = await searchRes.json();
  const posts = data?.data?.children ?? [];
  return posts.slice(0, 15).map((p: { data: { id: string; title: string; selftext: string; url: string; created_utc: number } }) => {
    const text = `${p.data.title} ${p.data.selftext || ""}`.trim();
    return {
      id: `reddit-${p.data.id}`,
      source: "reddit" as const,
      title: p.data.title,
      body: p.data.selftext || undefined,
      url: p.data.url,
      date: new Date(p.data.created_utc * 1000).toISOString(),
      sentiment: analyzeSentiment(text),
    };
  });
}

async function fetchNews(query: string): Promise<SourceItem[]> {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) return [];

  const res = await fetch(
    `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&pageSize=15&sortBy=relevance&apiKey=${apiKey}`
  );
  const data = await res.json();
  const articles = data?.articles ?? [];
  return articles.slice(0, 15).map((a: { title: string; description?: string; url?: string; publishedAt?: string }, i: number) => {
    const text = `${a.title} ${a.description || ""}`.trim();
    return {
      id: `news-${i}-${Date.now()}`,
      source: "news" as const,
      title: a.title,
      body: a.description,
      url: a.url,
      date: a.publishedAt,
      sentiment: analyzeSentiment(text),
    };
  });
}

async function fetchHackerNews(query: string): Promise<SourceItem[]> {
  const res = await fetch("https://hn.algolia.com/api/v1/search?query=" + encodeURIComponent(query) + "&hitsPerPage=15");
  const data = await res.json();
  const hits = data?.hits ?? [];
  return hits.slice(0, 15).map((h: { objectID: string; title: string; story_title?: string; comment?: string; url?: string; created_at_i?: number }) => {
    const title = h.title || h.story_title || "";
    const text = `${title} ${h.comment || ""}`.trim();
    return {
      id: `hn-${h.objectID}`,
      source: "hackernews" as const,
      title: title || "No title",
      body: h.comment,
      url: h.url,
      date: h.created_at_i ? new Date(h.created_at_i * 1000).toISOString() : undefined,
      sentiment: analyzeSentiment(text),
    };
  });
}

export async function fetchAllSources(topic: string): Promise<SourceItem[]> {
  const [reddit, news, hn] = await Promise.all([
    fetchReddit(topic),
    fetchNews(topic),
    fetchHackerNews(topic),
  ]);
  return [...reddit, ...news, ...hn];
}
