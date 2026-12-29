import { NextResponse } from 'next/server';

const FEEDS = [
  { source: 'Livemint', url: 'https://www.livemint.com/rss/markets' },
  { source: 'Economic Times', url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms' },
  { source: 'MarketWatch', url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories' },
];

function parseItems(xml, source) {
  const items = [];
  const matches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  for (const block of matches.slice(0, 4)) {
    const title = (block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)?.[1] ||
      block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '').trim();
    const link = (block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || '').trim();
    const pubDate = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || '').trim();
    if (title) items.push({ title, link, source, pubDate });
  }
  return items;
}

export async function GET() {
  const results = await Promise.all(
    FEEDS.map(async (f) => {
      try {
        const res = await fetch(f.url, { headers: { 'User-Agent': 'Mozilla/5.0' }, next: { revalidate: 300 } });
        const xml = await res.text();
        return parseItems(xml, f.source);
      } catch {
        return [];
      }
    })
  );

  const news = results.flat().slice(0, 10);
  return NextResponse.json({ news });
}
