import Sentiment from "sentiment";
import type { SentimentLabel, SentimentScore } from "./types";

const sentiment = new Sentiment();

function compoundToLabel(score: number): SentimentLabel {
  if (score > 0.1) return "positive";
  if (score < -0.1) return "negative";
  return "neutral";
}

export function analyzeSentiment(text: string): SentimentScore {
  const result = sentiment.analyze(text);
  const compound = result.score;
  return {
    label: compoundToLabel(compound),
    score: compound,
  };
}

export function getSentimentBreakdown(
  items: { sentiment: SentimentScore }[]
): { positive: number; neutral: number; negative: number } {
  const counts = { positive: 0, neutral: 0, negative: 0 };
  for (const item of items) {
    counts[item.sentiment.label]++;
  }
  const total = items.length;
  return {
    positive: total ? Math.round((counts.positive / total) * 100) : 0,
    neutral: total ? Math.round((counts.neutral / total) * 100) : 0,
    negative: total ? Math.round((counts.negative / total) * 100) : 0,
  };
}
