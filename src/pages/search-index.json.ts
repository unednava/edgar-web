import type { APIRoute } from 'astro';
import { getCatalog } from '../lib/catalog';

export const GET: APIRoute = async () => {
  const catalog = await getCatalog();
  const payload = catalog.map((item) => ({
    id: item.id,
    kind: item.kind,
    pillar: item.pillar,
    title: item.title,
    summary: item.summary,
    date: item.date,
    href: item.href,
    external: item.external,
    tags: item.tags,
    code: item.code,
    status: item.status,
    cost: item.cost,
    platform: item.platform,
    duration: item.duration,
    hasDownload: item.hasDownload,
    priceLabel: item.priceLabel,
    formatLabel: item.formatLabel,
    category: item.category,
    searchText: item.searchText,
  }));

  return new Response(JSON.stringify(payload), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
