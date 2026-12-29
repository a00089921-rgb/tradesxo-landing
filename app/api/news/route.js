import { NextResponse } from 'next/server';

const FEEDS = [
  { source: 'Livemint', url: 'https://www.livemint.com/rss/markets' },
  { source: 'Economic Times', url: 'https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms' },
  { source: 'MarketWatch', url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories' },
];

const cleanCdata = (str) =>
  (str || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();

function parseItems(xml, source) {
  const items = [];
  const matches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  for (const block of matches.slice(0, 4)) {
    const rawTitle = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || '';
    const title = cleanCdata(rawTitle);
    const link = cleanCdata(block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || '');
    const image =
      block.match(/<media:content[^>]+url=["']([^"']+)["']/i)?.[1] ||
      block.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i)?.[1] ||
      block.match(/<enclosure[^>]+url=["']([^"']+)["']/i)?.[1] ||
      block.match(/<img[^>]+src=["']([^"']+)["']/i)?.[1] ||
      '';
    if (title) items.push({ title, link, source, image });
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
