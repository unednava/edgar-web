// Datos de la página /bio/: los enlaces que van en los perfiles de redes sociales.
// Todo se edita aquí. El orden de la lista es el orden en que se ven en la página.
//
// Público: cualquiera que llegue desde Instagram, TikTok o LinkedIn. Nada de siglas
// ni de jerga: se lee en el móvil, de pie y con prisa.

import { site, substack } from './site';
import { shop } from './shop';

export interface BioLink {
  id: string;
  label: string; // nombre del enlace
  note: string; // una línea que explica qué hay al otro lado
  href: string; // vacío = el enlace no aparece
  featured?: boolean; // el destacado: va como botón negro (amarillo en modo oscuro)
}

export interface BioSocial {
  label: string;
  href: string;
}

// WhatsApp con el mensaje ya escrito, armado con el número de shop.ts.
const whatsappDigits = shop.whatsapp.replace(/\D/g, '');
const whatsappText = 'Hola, Edgar. Te escribo desde tus redes sociales.';
const whatsappUrl = whatsappDigits
  ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappText)}`
  : '';

// El primero es "Mi web": Edgar lo pidió arriba, y luego Substack.
const allLinks: BioLink[] = [
  {
    id: 'web',
    label: 'Mi web',
    href: '/',
    featured: true,
    note: 'Resultados con método, no con suerte.',
  },
  {
    id: 'substack',
    label: 'Substack',
    href: substack?.subscribe ?? '',
    note: 'Lo que pruebo en mis campañas, una vez por semana en tu correo.',
  },
  {
    id: 'antes-de-lanzar',
    label: 'Antes de lanzar (Gratis)',
    href: '/recursos/antes-de-lanzar/',
    note: 'Mazo gratis de 18 cartas para revisar antes de publicar una campaña.',
  },
  {
    id: 'recursos',
    label: 'Recursos',
    href: '/recursos/',
    note: 'Mazos de cartas para imprimir y tener al lado mientras trabajas.',
  },
  {
    id: 'mentorias',
    label: 'Mentorías 1 a 1',
    href: '/mentorias/',
    note: 'Una hora por videollamada para revisar tus campañas o tu negocio.',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    href: whatsappUrl,
    note: 'Escríbeme directo si tienes una duda o quieres coordinar.',
  },
];

// Si falta un dato (por ejemplo, todavía no hay Substack), ese enlace se omite solo.
export const bioLinks: BioLink[] = allLinks.filter((link) => link.href);

// Redes activas: las que estén vacías en site.ts no aparecen.
export const bioSocial: BioSocial[] = [
  { label: 'YouTube', href: site.social.youtube },
  { label: 'LinkedIn', href: site.social.linkedin },
  { label: 'Instagram', href: site.social.instagram },
  { label: 'TikTok', href: site.social.tiktok },
].filter((link) => link.href);

export const bio = {
  title: `${site.name} · Enlaces`,
  description:
    'Todos los enlaces de Edhatsu (Edgar Navarro) en un solo lugar: su web, la newsletter, los recursos gratis, las mentorías y su WhatsApp.',
  name: site.name,
  nameHighlight: '', // marca de una sola palabra: cabecera limpia, sin tira amarilla
  subtitle: 'Growth marketer. Campañas, datos y automatización, con los problemas incluidos.',
  motto: site.motto,
  llama: { src: '/brand/llama.webp', width: 48, height: 56 }, // misma proporción que el logo (24×28)
};

// Los enlaces que salen de la web se abren en otra pestaña; los de dentro, no.
export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}
