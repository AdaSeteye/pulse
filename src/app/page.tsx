import Link from "next/link";

export default function Home() {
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

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-16">
        <section className="text-center max-w-2xl mx-auto">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">
            Turn public conversation into clear consensus
          </h1>
          <p className="text-lg text-slate-600 mb-8">
            Enter a topic. We pull discussions from Reddit, news, and more, then analyze sentiment,
            extract key points, and generate an unbiased consensus summary.
          </p>
          <Link
            href="/analyze"
            className="inline-block px-6 py-3 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800"
          >
            Analyze a topic
          </Link>
        </section>

        <section className="mt-24 grid md:grid-cols-3 gap-8">
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
            <h2 className="font-semibold text-slate-900 mb-2">Multi-source</h2>
            <p className="text-slate-600 text-sm">
              Reddit, news feeds, and Hacker News. More sources, better picture.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
            <h2 className="font-semibold text-slate-900 mb-2">Sentiment & trends</h2>
            <p className="text-slate-600 text-sm">
              See how people feel and how it changes over time.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
            <h2 className="font-semibold text-slate-900 mb-2">Consensus summary</h2>
            <p className="text-slate-600 text-sm">
              One clear summary of the main viewpoints and arguments.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-slate-500">
        Consensus Pulse — Analyze. Summarize. Understand.
      </footer>
    </div>
  );
}
