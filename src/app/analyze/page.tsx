"use client";

import { useState } from "react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import type { AnalysisResult } from "@/lib/types";

const SENTIMENT_COLORS = { positive: "#22c55e", neutral: "#94a3b8", negative: "#ef4444" };

export default function AnalyzePage() {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Analysis failed");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error");
    } finally {
      setLoading(false);
    }
  }

  const pieData = result
    ? [
        { name: "Positive", value: result.sentimentBreakdown.positive, color: SENTIMENT_COLORS.positive },
        { name: "Neutral", value: result.sentimentBreakdown.neutral, color: SENTIMENT_COLORS.neutral },
        { name: "Negative", value: result.sentimentBreakdown.negative, color: SENTIMENT_COLORS.negative },
      ].filter((d) => d.value > 0)
    : [];

  const sourceBarData = result
    ? [
        { name: "Reddit", count: result.sourceCounts.reddit },
        { name: "News", count: result.sourceCounts.news },
        { name: "Hacker News", count: result.sourceCounts.hackernews },
      ]
    : [];

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b bg-white/80 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-xl font-bold text-slate-800">
            Consensus Pulse
          </Link>
          <nav className="flex gap-6">
            <Link href="/" className="text-slate-600 hover:text-slate-900">
              Home
            </Link>
            <Link href="/analyze" className="text-slate-900 font-medium">
              Analyze
            </Link>
            <Link href="/history" className="text-slate-600 hover:text-slate-900">
              History
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Analyze a topic</h1>

        <form onSubmit={handleSubmit} className="flex gap-3 mb-8">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. AI regulation, electric vehicles"
            className="flex-1 max-w-md px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-400 focus:border-transparent"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Analyzing…" : "Analyze"}
          </button>
        </form>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-8">
            <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-2">Consensus summary</h2>
              <p className="text-slate-700">{result.summary}</p>
            </section>

            <div className="grid md:grid-cols-2 gap-8">
              <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Sentiment</h2>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        nameKey="name"
                        label={({ name, value }) => `${name} ${value}%`}
                      >
                        {pieData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => `${value}%`} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-slate-500 text-sm">No sentiment distribution.</p>
                )}
              </section>
              <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900 mb-4">Sources</h2>
                {sourceBarData.some((d) => d.count > 0) ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={sourceBarData}>
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#64748b" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-slate-500 text-sm">No source data.</p>
                )}
              </section>
            </div>

            <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">Top phrases</h2>
              <div className="flex flex-wrap gap-2">
                {result.topPhrases.map((p) => (
                  <span
                    key={p}
                    className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm"
                  >
                    {p}
                  </span>
                ))}
              </div>
            </section>

            <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Sample items ({result.items.length} total)
              </h2>
              <ul className="space-y-3 max-h-96 overflow-y-auto">
                {result.items.slice(0, 20).map((item) => (
                  <li key={item.id} className="border-b border-slate-100 pb-3 last:border-0">
                    <span className="text-xs font-medium text-slate-500 uppercase">{item.source}</span>
                    <p className="font-medium text-slate-800">{item.title}</p>
                    {item.body && (
                      <p className="text-sm text-slate-600 line-clamp-2">{item.body}</p>
                    )}
                    <span
                      className={`text-xs ${
                        item.sentiment.label === "positive"
                          ? "text-green-600"
                          : item.sentiment.label === "negative"
                            ? "text-red-600"
                            : "text-slate-500"
                      }`}
                    >
                      {item.sentiment.label}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </main>

      <footer className="border-t py-6 text-center text-sm text-slate-500">
        Consensus Pulse — Analyze. Summarize. Understand.
      </footer>
    </div>
  );
}
