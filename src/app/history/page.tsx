"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { TopicRecord } from "@/lib/types";

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState<TopicRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/topics")
      .then((res) => res.json())
      .then((data) => setAnalyses(Array.isArray(data) ? data : []))
      .catch(() => setAnalyses([]))
      .finally(() => setLoading(false));
  }, []);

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
            <Link href="/history" className="text-slate-900 font-medium">
              History
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Analysis history</h1>

        {loading ? (
          <p className="text-slate-500">Loading…</p>
        ) : analyses.length === 0 ? (
          <div className="p-8 bg-white rounded-xl border border-slate-200 text-center text-slate-500">
            <p>No analyses yet.</p>
            <p className="mt-2 text-sm">Run an analysis from the Analyze page. History is saved when Supabase is configured.</p>
            <Link href="/analyze" className="inline-block mt-4 text-slate-900 font-medium hover:underline">
              Go to Analyze
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {analyses.map((a) => (
              <li key={a.id}>
                <Link
                  href={`/report/${a.id}`}
                  className="block p-4 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-slate-300"
                >
                  <h2 className="font-semibold text-slate-900">{a.topic}</h2>
                  <p className="text-sm text-slate-600 mt-1 line-clamp-2">{a.summary}</p>
                  <p className="text-xs text-slate-400 mt-2">
                    {new Date(a.created_at).toLocaleDateString()} · +{a.sentiment_positive}% / ={a.sentiment_neutral}% / −{a.sentiment_negative}%
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>

      <footer className="border-t py-6 text-center text-sm text-slate-500">
        Consensus Pulse — Analyze. Summarize. Understand.
      </footer>
    </div>
  );
}
