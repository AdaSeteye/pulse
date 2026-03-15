import { NextRequest, NextResponse } from "next/server";
import { fetchAllSources } from "@/lib/fetch-sources";
import { getSentimentBreakdown } from "@/lib/sentiment";
import { extractTopPhrases } from "@/lib/phrases";
import { generateSummary } from "@/lib/summary";
import { saveAnalysis } from "@/lib/supabase";
import type { AnalysisResult } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const topic = typeof body.topic === "string" ? body.topic.trim() : "";
    if (!topic) {
      return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    }

    const items = await fetchAllSources(topic);
    if (items.length === 0) {
      return NextResponse.json(
        { error: "No results found. Check API keys (Reddit, News API) in .env.local." },
        { status: 422 }
      );
    }

    const sentimentBreakdown = getSentimentBreakdown(items);
    const topPhrases = extractTopPhrases(items, 10);
    const summary = await generateSummary(topic, items);
    const sourceCounts = {
      reddit: items.filter((i) => i.source === "reddit").length,
      news: items.filter((i) => i.source === "news").length,
      hackernews: items.filter((i) => i.source === "hackernews").length,
    };

    const analysisId = await saveAnalysis(
      topic,
      summary,
      sentimentBreakdown,
      topPhrases,
      sourceCounts
    );

    const result: AnalysisResult = {
      topic,
      summary,
      sentimentBreakdown,
      topPhrases,
      sourceCounts,
      items,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json({ ...result, id: analysisId });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Analysis failed" }, { status: 500 });
  }
}
