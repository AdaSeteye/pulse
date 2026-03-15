import { createClient } from "@supabase/supabase-js";
import type { TopicRecord } from "./types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export async function saveAnalysis(
  topic: string,
  summary: string,
  sentimentBreakdown: { positive: number; neutral: number; negative: number },
  topPhrases: string[],
  sourceCounts: { reddit: number; news: number; hackernews: number }
): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("analyses")
    .insert({
      topic,
      summary,
      sentiment_positive: sentimentBreakdown.positive,
      sentiment_neutral: sentimentBreakdown.neutral,
      sentiment_negative: sentimentBreakdown.negative,
      top_phrases: topPhrases,
      source_counts: sourceCounts,
    })
    .select("id")
    .single();
  if (error) return null;
  return data?.id ?? null;
}

export async function getRecentAnalyses(limit = 20): Promise<TopicRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("analyses")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) return [];
  return (data ?? []).map((r: { id: string; topic: string; summary: string; sentiment_positive: number; sentiment_neutral: number; sentiment_negative: number; top_phrases: string[]; source_counts: { reddit: number; news: number; hackernews: number }; created_at: string }) => ({
    id: r.id,
    topic: r.topic,
    summary: r.summary,
    sentiment_positive: r.sentiment_positive,
    sentiment_neutral: r.sentiment_neutral,
    sentiment_negative: r.sentiment_negative,
    top_phrases: r.top_phrases ?? [],
    source_counts: r.source_counts ?? { reddit: 0, news: 0, hackernews: 0 },
    created_at: r.created_at,
  }));
}

export async function getAnalysisById(id: string): Promise<TopicRecord | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("analyses").select("*").eq("id", id).single();
  if (error || !data) return null;
  return {
    id: data.id,
    topic: data.topic,
    summary: data.summary,
    sentiment_positive: data.sentiment_positive,
    sentiment_neutral: data.sentiment_neutral,
    sentiment_negative: data.sentiment_negative,
    top_phrases: data.top_phrases ?? [],
    source_counts: data.source_counts ?? { reddit: 0, news: 0, hackernews: 0 },
    created_at: data.created_at,
  };
}
