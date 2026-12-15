// Catálogo unificado de Edhatsu Lab:
// Reúne experimentos, videos, mazos, ensayos de Substack y bitácora en un solo índice buscable.

import { getCollection } from 'astro:content';
import { products, formatPrice, productUrl } from '../data/shop';
import { latestPosts } from '../data/blog';

export type CatalogKind = 'experimento' | 'video' | 'mazo' | 'substack' | 'bitacora';

export interface CatalogItem {
  id: string;
  kind: CatalogKind;
  title: string;
  summary: string;
  date: string; // YYYY-MM-DD
  href: string;
  external: boolean;
  tags: string[];
  // Metadatos específicos según el tipo de ficha
  code?: string; // EXP-001
  status?: 'funciono' | 'fallo' | 'en-curso';
  cost?: string;
  platform?: 'youtube' | 'tiktok' | 'instagram';
  duration?: string;
  hasDownload?: boolean;
  priceLabel?: string;
  formatLabel?: string;
  category?: string;
  featured?: boolean;
  searchText: string;
}

export const kindLabels: Record<CatalogKind, string> = {
  experimento: 'Experimento',
  video: 'Video',
  mazo: 'Mazo',
  substack: 'Substack',
  bitacora: 'Bitácora',
};

export const statusLabels: Record<'funciono' | 'fallo' | 'en-curso', string> = {
  funciono: 'FUNCIONÓ',
  fallo: 'FALLÓ',
  'en-curso': 'EN CURSO',
};

export const platformLabels: Record<'youtube' | 'tiktok' | 'instagram', string> = {
  youtube: 'YouTube',
  tiktok: 'TikTok',
  instagram: 'Reels',
};

export async function getCatalog(): Promise<CatalogItem[]> {
  const [labEntries, videoEntries, logEntries] = await Promise.all([
    getCollection('lab', (entry) => !entry.data.draft),
    getCollection('videos'),
    getCollection('bitacora', (entry) => !entry.data.draft),
  ]);

  const items: CatalogItem[] = [];

  for (const entry of labEntries) {
    const d = entry.data;
    items.push({
      id: `lab-${entry.id}`,
      kind: 'experimento',
      title: d.title,
      summary: d.summary,
      date: d.date,
      href: `/lab/${entry.id}/`,
      external: false,
      tags: d.tags,
      code: d.code,
      status: d.status,
      cost: d.cost,
      hasDownload: Boolean(d.downloadUrl),
      featured: d.featured,
      searchText: [d.code, d.title, d.summary, d.hypothesis, d.result, d.tags.join(' '), entry.body ?? '']
        .join(' ')
        .toLowerCase(),
    });
  }

  for (const entry of videoEntries) {
    const d = entry.data;
    items.push({
      id: `video-${entry.id}`,
      kind: 'video',
      title: d.title,
      summary: d.summary,
      date: d.date,
      href: `/videos/${entry.id}/`,
      external: false,
      tags: d.tags,
      platform: d.platform,
      duration: d.duration,
      hasDownload: Boolean(d.downloadUrl),
      featured: d.featured,
      searchText: [d.title, d.summary, platformLabels[d.platform], d.tags.join(' '), entry.body ?? '']
        .join(' ')
        .toLowerCase(),
    });
  }

  for (const p of products) {
    items.push({
      id: `mazo-${p.id}`,
      kind: 'mazo',
      title: p.title,
      summary: p.description,
      date: p.date,
      href: productUrl(p),
      external: false,
      tags: p.tags,
      priceLabel: formatPrice(p),
      formatLabel: p.format,
      hasDownload: true,
      featured: p.featured,
      searchText: [p.title, p.format, p.description, p.tags.join(' '), ...(p.includes ?? [])]
        .join(' ')
        .toLowerCase(),
    });
  }

  for (const post of latestPosts) {
    items.push({
      id: `substack-${post.url.split('/').filter(Boolean).pop() ?? 'post'}`,
      kind: 'substack',
      title: post.title,
      summary: post.excerpt ?? 'Ensayo largo publicado en Substack.',
      date: post.date || '2026-11-01',
      href: post.url,
      external: true,
      tags: ['Substack', 'Ensayo'],
      featured: true,
      searchText: [post.title, post.excerpt ?? '', 'substack ensayo articulo blog'].join(' ').toLowerCase(),
    });
  }

  for (const entry of logEntries) {
    const d = entry.data;
    items.push({
      id: `bitacora-${entry.id}`,
      kind: 'bitacora',
      title: d.title,
      summary: d.summary,
      date: d.date,
      href: `/bitacora/${entry.id}/`,
      external: false,
      tags: d.tags,
      category: d.category,
      featured: d.featured,
      searchText: [d.title, d.summary, d.category, d.tags.join(' '), entry.body ?? ''].join(' ').toLowerCase(),
    });
  }

  return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

export function getAllTags(items: CatalogItem[]): string[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    for (const tag of item.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([tag]) => tag);
}

export function formatShortDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00Z`);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
