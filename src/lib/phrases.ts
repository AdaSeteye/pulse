const STOP = new Set(
  "a an the and or but in on at to for of with by from as is was are were be been being have has had do does did will would could should may might must can need to it its this that these those i you he she we they what which who when where why how all each every both few more most other some such no not only own same so than too very just".split(" ")
);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w) && !/^\d+$/.test(w));
}

export function extractTopPhrases(items: { title: string; body?: string }[], limit = 10): string[] {
  const counts: Record<string, number> = {};
  for (const item of items) {
    const text = `${item.title} ${item.body || ""}`.trim();
    const words = tokenize(text);
    for (const w of words) {
      counts[w] = (counts[w] || 0) + 1;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}
