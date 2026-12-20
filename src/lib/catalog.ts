// Catálogo unificado de Edhatsu Lab:
// Reúne experimentos, videos, mazos, ensayos de Substack y bitácora en un solo índice buscable.

import { getCollection } from 'astro:content';
import { products, formatPrice, productUrl, whatsappLink, type SampleCard } from '../data/shop';
import { latestPosts } from '../data/blog';

export type CatalogKind = 'curso' | 'experimento' | 'video' | 'mazo' | 'substack' | 'bitacora';
export type CatalogPillar = 'cursos' | 'recursos' | 'lab' | 'bitacora';

export interface CourseLessonPreview {
  number: number;
  title: string;
  duration?: string;
  status: 'disponible' | 'proximamente';
}

export interface RelatedItem {
  id: string;
  title: string;
  formatLabel?: string;
  priceLabel?: string;
}

export interface CatalogItem {
  id: string;
  kind: CatalogKind;
  pillar: CatalogPillar;
  title: string;
  summary: string;
  date: string; // YYYY-MM-DD
  href: string;
  external: boolean;
  tags: string[];
  // Metadatos específicos según el tipo de ficha
  code?: string; // EXP-001
  status?: 'funciono' | 'fallo' | 'en-curso';
  courseStatus?: 'en-curso' | 'completo' | 'proximamente';
  lessonCount?: number;
  availableLessonCount?: number;
  lessonsPreview?: CourseLessonPreview[];
  cost?: string;
  hypothesis?: string;
  result?: string;
  labMetric?: string;
  platform?: 'youtube' | 'tiktok' | 'instagram';
  altPlatform?: 'youtube' | 'tiktok' | 'instagram';
  videoUrl?: string;
  altUrl?: string;
  youtubeId?: string;
  tiktokId?: string;
  isShort?: boolean;
  duration?: string;
  hasDownload?: boolean;
  downloadUrl?: string;
  downloadLabel?: string;
  priceLabel?: string;
  formatLabel?: string;
  totalCards?: number;
  gumroad?: string;
  whatsappUrl?: string | null;
  includes?: string[];
  sampleCards?: SampleCard[];
  hasPromptPlayground?: boolean;
  relatedItem?: RelatedItem;
  category?: string;
  cover?: string;
  featured?: boolean;
  // Contenido compacto para el modal, "Copiar para IA" y "Leer en voz alta"
  bodyParagraphs?: string[];
  bullets?: string[];
  copyText: string;
  readText: string;
  searchText: string;
}

function extractTikTokId(...urls: (string | undefined)[]): string | undefined {
  for (const u of urls) {
    if (!u) continue;
    const match = u.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i) ?? u.match(/\/video\/(\d+)/i);
    if (match?.[1]) return match[1];
  }
  return undefined;
}

function parseMarkdownCompact(raw: string | undefined): { paragraphs: string[]; bullets: string[] } {
  if (!raw) return { paragraphs: [], bullets: [] };
  const paragraphs: string[] = [];
  const bullets: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (/^[-*]\s+/.test(trimmed)) {
      bullets.push(trimmed.replace(/^[-*]\s+/, '').replace(/\*\*/g, ''));
    } else if (paragraphs.length < 3) {
      paragraphs.push(trimmed.replace(/\*\*/g, ''));
    }
  }
  return { paragraphs, bullets: bullets.slice(0, 5) };
}

export const kindLabels: Record<CatalogKind, string> = {
  curso: 'Curso',
  experimento: 'Experimento',
  video: 'Video',
  mazo: 'Recurso',
  substack: 'Substack',
  bitacora: 'Bitácora',
};

export const pillarLabels: Record<CatalogPillar, string> = {
  cursos: 'Cursos',
  recursos: 'Recursos',
  lab: 'Lab',
  bitacora: 'Bitácora',
};

export const courseStatusLabels: Record<'en-curso' | 'completo' | 'proximamente', string> = {
  'en-curso': 'En curso',
  completo: 'Completo',
  proximamente: 'Próximamente',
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
  const [courseEntries, labEntries, videoEntries, logEntries] = await Promise.all([
    getCollection('cursos', (entry) => !entry.data.draft),
    getCollection('lab', (entry) => !entry.data.draft),
    getCollection('videos', (entry) => !entry.data.draft),
    getCollection('bitacora', (entry) => !entry.data.draft),
  ]);

  const items: CatalogItem[] = [];

  for (const entry of courseEntries) {
    const d = entry.data;
    const { paragraphs, bullets } = parseMarkdownCompact(entry.body);
    const sortedLessons = [...d.lessons].sort((a, b) => a.number - b.number);
    const availableCount = sortedLessons.filter((l) => l.status === 'disponible').length;
    const lessonLines = sortedLessons.map(
      (l) => `${String(l.number).padStart(2, '0')}. ${l.title}${l.status === 'proximamente' ? ' (Próximamente)' : l.duration ? ` (${l.duration})` : ''}`,
    );
    const copyText = [
      `# Curso: ${d.title}`,
      `Estado: ${courseStatusLabels[d.status]} · ${availableCount} ${availableCount === 1 ? 'clase disponible' : 'clases disponibles'}`,
      '',
      d.summary,
      ...(lessonLines.length ? ['', '## Tracklist de clases', ...lessonLines.map((l) => `- ${l}`)] : []),
      '',
      `Fuente: Edhatsu Lab (/cursos/${entry.id}/)`,
    ].join('\n');
    const readText = [
      `Curso ${d.title}. ${courseStatusLabels[d.status]}.`,
      d.summary,
      ...paragraphs,
      ...sortedLessons.map((l) => `Clase ${l.number}: ${l.title}`),
    ].join('. ');

    items.push({
      id: `curso-${entry.id}`,
      kind: 'curso',
      pillar: 'cursos',
      title: d.title,
      summary: d.summary,
      date: d.date,
      href: `/cursos/${entry.id}/`,
      external: false,
      tags: d.tags,
      courseStatus: d.status,
      lessonCount: sortedLessons.length,
      availableLessonCount: availableCount,
      lessonsPreview: sortedLessons.map((l) => ({
        number: l.number,
        title: l.title,
        duration: l.duration,
        status: l.status,
      })),
      cover: d.cover,
      featured: d.featured,
      bodyParagraphs: paragraphs,
      bullets: bullets.length ? bullets : lessonLines.slice(0, 5),
      copyText,
      readText,
      searchText: [
        'curso',
        d.title,
        d.summary,
        courseStatusLabels[d.status],
        d.tags.join(' '),
        sortedLessons.map((l) => l.title).join(' '),
        entry.body ?? '',
      ]
        .join(' ')
        .toLowerCase(),
    });
  }

  for (const entry of labEntries) {
    const d = entry.data;
    const { paragraphs, bullets } = parseMarkdownCompact(entry.body);
    const copyText = [
      `# ${d.code} · ${d.title}`,
      `Estado: ${statusLabels[d.status]} · Costo: ${d.cost}`,
      '',
      d.summary,
      '',
      `Hipótesis: ${d.hypothesis}`,
      `Resultado: ${d.result}`,
      ...(bullets.length ? ['', ...bullets.map((b) => `- ${b}`)] : []),
      '',
      `Fuente: Edhatsu Lab (/lab/${entry.id}/)`,
    ].join('\n');
    const readText = [d.title, d.summary, `Hipótesis: ${d.hypothesis}`, `Resultado: ${d.result}`, ...bullets].join('. ');
    items.push({
      id: `lab-${entry.id}`,
      kind: 'experimento',
      pillar: 'lab',
      title: d.title,
      summary: d.summary,
      date: d.date,
      href: `/lab/${entry.id}/`,
      external: false,
      tags: d.tags,
      code: d.code,
      status: d.status,
      cost: d.cost,
      hypothesis: d.hypothesis,
      result: d.result,
      labMetric: d.labMetric,
      hasDownload: Boolean(d.downloadUrl),
      downloadUrl: d.downloadUrl,
      downloadLabel: d.downloadLabel,
      cover: d.cover,
      featured: d.featured,
      bodyParagraphs: paragraphs,
      bullets,
      copyText,
      readText,
      searchText: [d.code, d.title, d.summary, d.hypothesis, d.result, d.tags.join(' '), entry.body ?? '']
        .join(' ')
        .toLowerCase(),
    });
  }

  for (const entry of videoEntries) {
    const d = entry.data;
    const { paragraphs, bullets } = parseMarkdownCompact(entry.body);
    const tiktokId = extractTikTokId(d.url, d.altUrl);
    const isShort = Boolean(d.url.includes('/shorts/') || d.altUrl?.includes('/shorts/'));
    const relatedProduct = d.relatedDeck ? products.find((p) => p.id === d.relatedDeck) : undefined;
    const relatedItem: RelatedItem | undefined = relatedProduct
      ? {
          id: `mazo-${relatedProduct.id}`,
          title: relatedProduct.title,
          formatLabel: relatedProduct.format,
          priceLabel: formatPrice(relatedProduct),
        }
      : undefined;
    const copyText = [
      `# ${d.title}`,
      `Plataforma: ${platformLabels[d.platform]}${d.altPlatform ? ` y ${platformLabels[d.altPlatform]}` : ''} · ${d.duration}`,
      `Enlace: ${d.url}`,
      ...(d.altUrl ? [`Enlace alternativo: ${d.altUrl}`] : []),
      '',
      d.summary,
      ...(paragraphs.length ? ['', ...paragraphs] : []),
      ...(bullets.length ? ['', '## Ideas clave', ...bullets.map((b) => `- ${b}`)] : []),
      '',
      'Fuente: Edhatsu Lab',
    ].join('\n');
    const readText = [d.title, d.summary, ...paragraphs, ...bullets].join('. ');
    items.push({
      id: `video-${entry.id}`,
      kind: 'video',
      pillar: 'lab',
      title: d.title,
      summary: d.summary,
      date: d.date,
      href: `/videos/${entry.id}/`,
      external: false,
      tags: d.tags,
      platform: d.platform,
      altPlatform: d.altPlatform,
      videoUrl: d.url,
      altUrl: d.altUrl,
      youtubeId: d.youtubeId,
      tiktokId,
      isShort,
      duration: d.duration,
      hasDownload: Boolean(d.downloadUrl),
      downloadUrl: d.downloadUrl,
      downloadLabel: d.downloadLabel,
      relatedItem,
      cover: d.cover ?? (d.youtubeId ? `https://i.ytimg.com/vi/${d.youtubeId}/hqdefault.jpg` : undefined),
      featured: d.featured,
      bodyParagraphs: paragraphs,
      bullets,
      copyText,
      readText,
      searchText: [d.title, d.summary, platformLabels[d.platform], d.tags.join(' '), entry.body ?? '']
        .join(' ')
        .toLowerCase(),
    });
  }

  for (const p of products) {
    const priceLabel = formatPrice(p);
    const copyText = [
      `# ${p.title} (${p.format})`,
      `Precio: ${priceLabel} · Descarga: ${p.gumroad}`,
      '',
      p.description,
      ...(p.includes?.length ? ['', '## Qué incluye', ...p.includes.map((i) => `- ${i}`)] : []),
      ...(p.sampleCards?.length
        ? ['', '## Cartas de muestra', ...p.sampleCards.map((c) => `- **${c.code}:** ${c.front} → ${c.back}`)]
        : []),
      '',
      'Fuente: Edhatsu Lab',
    ].join('\n');
    const readText = [
      `${p.title}. ${p.format}. ${priceLabel}`,
      p.description,
      ...(p.includes ?? []),
      ...(p.sampleCards?.map((c) => `${c.front} ${c.back}`) ?? []),
    ].join('. ');
    items.push({
      id: `mazo-${p.id}`,
      kind: 'mazo',
      pillar: 'recursos',
      title: p.title,
      summary: p.description,
      date: p.date,
      href: productUrl(p),
      external: false,
      tags: p.tags,
      priceLabel,
      formatLabel: p.format,
      totalCards: p.totalCards,
      gumroad: p.gumroad,
      whatsappUrl: whatsappLink(p),
      includes: p.includes,
      sampleCards: p.sampleCards,
      hasPromptPlayground: p.hasPromptPlayground,
      hasDownload: true,
      cover: p.cover,
      featured: p.featured,
      bodyParagraphs: p.details?.slice(0, 2),
      bullets: p.includes,
      copyText,
      readText,
      searchText: [p.title, p.format, p.description, p.tags.join(' '), ...(p.includes ?? [])]
        .join(' ')
        .toLowerCase(),
    });
  }

  for (const post of latestPosts) {
    const excerpt = post.excerpt ?? 'Ensayo largo publicado en Substack.';
    const copyText = [
      `# ${post.title}`,
      `Publicado en Substack: ${post.url}`,
      '',
      excerpt,
      '',
      'Fuente: Edhatsu Lab',
    ].join('\n');
    const readText = [post.title, excerpt].join('. ');
    items.push({
      id: `substack-${post.url.split('/').filter(Boolean).pop() ?? 'post'}`,
      kind: 'substack',
      pillar: 'bitacora',
      title: post.title,
      summary: excerpt,
      date: post.date || '2026-11-01',
      href: post.url,
      external: true,
      tags: ['Substack', 'Ensayo'],
      featured: true,
      bodyParagraphs: [excerpt],
      copyText,
      readText,
      searchText: [post.title, post.excerpt ?? '', 'substack ensayo articulo blog'].join(' ').toLowerCase(),
    });
  }

  for (const entry of logEntries) {
    const d = entry.data;
    const { paragraphs, bullets } = parseMarkdownCompact(entry.body);
    const copyText = [
      `# ${d.title}`,
      `Bitácora (${d.category}) · ${d.date}`,
      '',
      d.summary,
      ...(paragraphs.length ? ['', ...paragraphs] : []),
      ...(bullets.length ? ['', ...bullets.map((b) => `- ${b}`)] : []),
      '',
      'Fuente: Edhatsu Lab',
    ].join('\n');
    const readText = [d.title, d.summary, ...paragraphs, ...bullets].join('. ');
    items.push({
      id: `bitacora-${entry.id}`,
      kind: 'bitacora',
      pillar: 'bitacora',
      title: d.title,
      summary: d.summary,
      date: d.date,
      href: `/bitacora/${entry.id}/`,
      external: false,
      tags: d.tags,
      category: d.category,
      cover: d.cover,
      featured: d.featured,
      bodyParagraphs: paragraphs,
      bullets,
      copyText,
      readText,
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
