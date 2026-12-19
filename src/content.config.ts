import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lab = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lab' }),
  schema: z.object({
    code: z.string(), // ej. EXP-001
    title: z.string(),
    date: z.string(), // YYYY-MM-DD
    summary: z.string(),
    status: z.enum(['funciono', 'fallo', 'en-curso']),
    cost: z.string(), // ej. "$0", "$45 USD", "2 horas"
    hypothesis: z.string(),
    result: z.string(),
    labMetric: z.string().optional(), // dato clave breve para revelar en hover (costo real, hallazgo o estado)
    tags: z.array(z.string()).default([]),
    downloadUrl: z.string().optional(),
    downloadLabel: z.string().optional(),
    relatedDeck: z.string().optional(),
    cover: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false), // borradores internos (p. ej. plantilla de colección vacía): no se publican
  }),
});

const videos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/videos' }),
  schema: z.object({
    title: z.string(),
    date: z.string(), // YYYY-MM-DD
    platform: z.enum(['youtube', 'tiktok', 'instagram']),
    url: z.string(),
    altPlatform: z.enum(['youtube', 'tiktok', 'instagram']).optional(),
    altUrl: z.string().optional(),
    youtubeId: z.string().optional(),
    duration: z.string(), // ej. "7 min", "0:55"
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    downloadUrl: z.string().optional(),
    downloadLabel: z.string().optional(),
    relatedDeck: z.string().optional(),
    cover: z.string().optional(),
    featured: z.boolean().default(false),
  }),
});

const bitacora = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/bitacora' }),
  schema: z.object({
    title: z.string(),
    date: z.string(), // YYYY-MM-DD
    summary: z.string(),
    category: z.enum(['videojuegos', 'personal', 'notas']).default('notas'),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false), // borradores internos (p. ej. plantilla de colección vacía): no se publican
  }),
});

export const collections = { lab, videos, bitacora };
