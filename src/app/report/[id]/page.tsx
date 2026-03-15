"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { TopicRecord } from "@/lib/types";

const SENTIMENT_COLORS = { positive: "#22c55e", neutral: "#94a3b8", negative: "#ef4444" };

export default function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string | null>(null);
  const [report, setReport] = useState<TopicRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    params.then((p) => setId(p.id));
  }, [params]);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/topics/${id}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setReport(data))
      .catch(() => setReport(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading || !id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Loading…</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-slate-600">Report not found.</p>
        <Link href="/history" className="text-slate-900 font-medium hover:underline">
          Back to History
        </Link>
      </div>
    );
  }

  const pieData = [
    { name: "Positive", value: report.sentiment_positive, color: SENTIMENT_COLORS.positive },
    { name: "Neutral", value: report.sentiment_neutral, color: SENTIMENT_COLORS.neutral },
    { name: "Negative", value: report.sentiment_negative, color: SENTIMENT_COLORS.negative },
  ].filter((d) => d.value > 0);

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
            <Link href="/analyze" className="text-slate-600 hover:text-slate-900">
              Analyze
            </Link>
            <Link href="/history" className="text-slate-600 hover:text-slate-900">
              History
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <Link href="/history" className="text-sm text-slate-500 hover:text-slate-700 mb-6 inline-block">
          ← Back to history
        </Link>
        <h1 className="text-2xl font-bold text-slate-900 mb-6">{report.topic}</h1>
        <p className="text-slate-600 text-sm mb-8">
          {new Date(report.created_at).toLocaleString()}
        </p>

        <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm mb-8">
          <h2 className="text-lg font-semibold text-slate-900 mb-2">Consensus summary</h2>
          <p className="text-slate-700">{report.summary}</p>
        </section>

        <div className="grid md:grid-cols-2 gap-8 mb-8">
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
              <p className="text-slate-500 text-sm">No sentiment data.</p>
            )}
          </section>
          <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Sources</h2>
            <ul className="space-y-2">
              <li className="flex justify-between">
                <span>Reddit</span>
                <span className="font-medium">{report.source_counts.reddit}</span>
              </li>
              <li className="flex justify-between">
                <span>News</span>
                <span className="font-medium">{report.source_counts.news}</span>
              </li>
              <li className="flex justify-between">
                <span>Hacker News</span>
                <span className="font-medium">{report.source_counts.hackernews}</span>
              </li>
            </ul>
          </section>
        </div>

        <section className="p-6 bg-white rounded-xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">Top phrases</h2>
          <div className="flex flex-wrap gap-2">
            {report.top_phrases.map((p) => (
              <span
                key={p}
                className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm"
              >
                {p}
              </span>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-slate-500">
        Consensus Pulse — Analyze. Summarize. Understand.
      </footer>
    </div>
  );
}
