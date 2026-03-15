import type { SourceItem } from "./types";
import { getSentimentBreakdown } from "./sentiment";
import { extractTopPhrases } from "./phrases";

function buildTemplateSummary(
  topic: string,
  items: SourceItem[],
  sentimentBreakdown: { positive: number; neutral: number; negative: number },
  topPhrases: string[]
): string {
  const total = items.length;
  const redditCount = items.filter((i) => i.source === "reddit").length;
  const newsCount = items.filter((i) => i.source === "news").length;
  const hnCount = items.filter((i) => i.source === "hackernews").length;

  let summary = `Based on ${total} items from Reddit (${redditCount}), news (${newsCount}), and Hacker News (${hnCount}), discussion around "${topic}" shows a mixed sentiment: `;
  summary += `${sentimentBreakdown.positive}% positive, ${sentimentBreakdown.neutral}% neutral, and ${sentimentBreakdown.negative}% negative. `;
  summary += `Frequently mentioned terms include: ${topPhrases.slice(0, 5).join(", ")}. `;
  summary += `This consensus is derived from automated sentiment analysis and keyword extraction.`;
  return summary;
}

export async function generateSummary(
  topic: string,
  items: SourceItem[]
): Promise<string> {
  const sentimentBreakdown = getSentimentBreakdown(items);
  const topPhrases = extractTopPhrases(items);

  const apiKey = process.env.OPENAI_API_KEY;
  if (apiKey && items.length > 0) {
    try {
      const excerpt = items
        .slice(0, 12)
        .map((i) => `[${i.source}] ${i.title} ${(i.body || "").slice(0, 100)}`)
        .join("\n");
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-3.5-turbo",
          messages: [
            {
              role: "user",
              content: `Topic: "${topic}". Below are excerpts from Reddit, news, and Hacker News. Write a short, neutral consensus summary (2-3 sentences) of what people are saying. Do not add your opinion.\n\n${excerpt}`,
            },
          ],
          max_tokens: 200,
        }),
      });
      const data = await res.json();
      const content = data?.choices?.[0]?.message?.content?.trim();
      if (content) return content;
    } catch {
      // fallback to template
    }
  }
  return buildTemplateSummary(topic, items, sentimentBreakdown, topPhrases);
}
