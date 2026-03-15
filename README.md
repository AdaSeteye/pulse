# Consensus Pulse

A web platform that analyzes public discussions from Reddit, news, and Hacker News and produces **sentiment breakdowns**, **top phrases**, and **consensus summaries** on any topic.

## Features

- **Multi-source ingestion**: Reddit (search), News API, Hacker News (Algolia)
- **Sentiment analysis**: Per-item and aggregated (positive / neutral / negative)
- **Key phrase extraction**: Most frequent meaningful terms
- **Consensus summary**: Template-based or OpenAI-generated (optional)
- **Dashboard**: Sentiment pie chart, source bar chart, top phrases, sample items
- **History & reports**: Saved analyses in Supabase; view past reports by ID
- **Shareable report links**: `/report/[id]` for each analysis

## Quick start

1. **Clone and install**
   ```bash
   cd consensus-pulse
   npm install
   ```

2. **Environment variables**  
   Copy `.env.local.example` to `.env.local` and fill in:
   - **Reddit**: Create an app at [reddit.com/prefs/apps](https://www.reddit.com/prefs/apps) (type: script). Set `NEXT_PUBLIC_REDDIT_CLIENT_ID` and `NEXT_PUBLIC_REDDIT_CLIENT_SECRET`.
   - **News API**: Get a key at [newsapi.org](https://newsapi.org) (free tier: 100 requests/day). Set `NEWS_API_KEY`.
   - **Supabase**: Create a project at [supabase.com](https://supabase.com). Run `supabase-schema.sql` in the SQL Editor. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - **OpenAI** (optional): Set `OPENAI_API_KEY` for AI-generated summaries; otherwise a template summary is used.

3. **Run locally**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). Use **Analyze** to run an analysis, **History** to see saved runs.

## Deploy for free

### Vercel (recommended)

1. Push the repo to GitHub.
2. Go to [vercel.com](https://vercel.com) → Import project → select the repo.
3. Add the same env vars in Vercel: **Settings → Environment Variables**.
4. Deploy. Your app will be at `https://your-project.vercel.app`.

### Netlify

1. Push to GitHub.
2. In [Netlify](https://netlify.com): Add new site → Import from Git → select repo.
3. Build command: `npm run build`. Publish directory: `.next` (or use Next.js runtime; Netlify supports it).
4. Add env vars in Site settings → Environment variables.
5. Deploy.

### Other

- **Railway** / **Render**: Connect repo, set build to `npm run build` and start to `npm start`, add env vars.
- **Supabase** stays free tier for DB; **Reddit** and **News API** are free within their limits.

## Project structure

```
src/
  app/
    page.tsx          # Home
    analyze/page.tsx  # Analyze form + results dashboard
    history/page.tsx  # List of past analyses
    report/[id]/      # Single report view
    api/
      analyze/        # POST: run analysis
      topics/         # GET: list analyses
      topics/[id]/    # GET: one analysis
  lib/
    types.ts          # Shared types
    sentiment.ts      # Sentiment analysis (sentiment pkg)
    fetch-sources.ts  # Reddit, News, HN fetchers
    phrases.ts        # Top phrase extraction
    summary.ts        # Template or OpenAI summary
    supabase.ts       # Save/load analyses
```

## Limits

- **News API**: 100 requests/day on free tier.
- **Reddit**: Rate limits apply; we fetch once per analysis.
- **Vercel serverless**: ~10s timeout on free plan; keep topic fetch sizes moderate (current limits: ~15 per source).
- **Supabase**: Free tier is enough for hundreds of analyses.

## License

MIT.
