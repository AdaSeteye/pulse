export type SentimentLabel = "positive" | "neutral" | "negative";

export interface SentimentScore {
  label: SentimentLabel;
  score: number;
}

export interface SourceItem {
  id: string;
  source: "reddit" | "news" | "hackernews";
  title: string;
  body?: string;
  url?: string;
  date?: string;
  sentiment: SentimentScore;
}

export interface AnalysisResult {
  topic: string;
  summary: string;
  sentimentBreakdown: { positive: number; neutral: number; negative: number };
  topPhrases: string[];
  sourceCounts: { reddit: number; news: number; hackernews: number };
  items: SourceItem[];
  createdAt: string;
}

export interface TopicRecord {
  id: string;
  topic: string;
  summary: string;
  sentiment_positive: number;
  sentiment_neutral: number;
  sentiment_negative: number;
  top_phrases: string[];
  source_counts: { reddit: number; news: number; hackernews: number };
  created_at: string;
}
