// Mazos y recursos descargables de Edhatsu Lab.
// Todos son gratis o en modelo "paga lo que quieras" ($0+) vía Gumroad Overlay.

export type PricingModel = 'gratis' | 'pwyw';

export interface SampleCard {
  code: string;
  front: string;
  back: string;
}

export interface Product {
  id: string;
  title: string;
  format: string;
  totalCards?: number;
  description: string;
  includes?: string[];
  forWho?: string[];
  details?: string[];
  sampleCards?: SampleCard[];
  hasPromptPlayground?: boolean;
  priceUsd: number; // 0 = gratis o $0+
  pricingModel: PricingModel;
  gumroad: string;
  cover?: string;
  tags: string[];
  date: string; // YYYY-MM-DD
  featured?: boolean;
}

export const shop = {
  whatsapp: '+58 414 0277848',
  title: 'Mazos y recursos',
  intro:
    'Mazos de cartas para imprimir y usar al lado mientras trabajas. Gratis o en modelo «paga lo que quieras» ($0+).',
  howToBuy: [
    {
      title: 'Descarga directa en Gumroad ($0+)',
      text: 'Eliges el monto que quieras (desde $0) y el PDF te llega al correo al instante, sin salir de la web.',
    },
    {
      title: 'Aporte opcional en bolívares',
      text: 'Si quieres apoyar el laboratorio desde Venezuela en bolívares, puedes escribirme por WhatsApp.',
    },
  ],
};

export const products: Product[] = [
  {
    id: 'antes-de-lanzar',
    title: 'Antes de lanzar',
    format: 'Mazo de 18 cartas',
    totalCards: 18,
    description:
      '16 cartas con lo que reviso antes de publicar una campaña en Meta o en Google: el anuncio, la medición, el dinero y lo que va en automático.',
    includes: [
      '16 cartas de revisión y 2 de instrucciones, tamaño póker (63 × 88 mm)',
      'PDF para imprimir en casa en papel Carta, con marcas de corte y reverso',
      'El mismo PDF en papel A4',
    ],
    forWho: [
      'Si vas a publicar tu primera campaña',
      'Si publicas campañas sin una revisión fija y a veces se te escapa algo',
    ],
    details: [
      'En mi experiencia, la mayoría de los sustos de la primera semana vienen de cosas simples: un enlace roto, un píxel que no registra nada o un presupuesto diario que en realidad era el del mes. Estas cartas están para atrapar eso a tiempo.',
      'Reparte las cartas sobre la mesa, lee cada una y dale la vuelta cuando la hayas comprobado. Si solo tienes cinco minutos, revisa los cuatro ases.',
      'Lo que no hace: no garantiza que la campaña funcione. Te ayuda a que no falle por un descuido.',
    ],
    priceUsd: 0,
    pricingModel: 'gratis',
    sampleCards: [
      {
        code: 'AS · ENLACES',
        front: '¿Probaste el enlace final desde un teléfono con datos móviles?',
        back: 'Abre el enlace fuera de tu Wi-Fi y completa el paso principal (registro o WhatsApp) antes de encender el anuncio.',
      },
      {
        code: 'AS · MEDICIÓN',
        front: '¿El evento principal está disparando una sola vez por acción?',
        back: 'Comprueba en el administrador de eventos que no se dupliquen conversiones ni falte el evento de contacto o compra.',
      },
      {
        code: 'AS · PRESUPUESTO',
        front: '¿Confirmaste que el monto cargado es diario y no el total del mes?',
        back: 'Revisa moneda, zona horaria y tope de gasto antes de publicar para evitar sustos las primeras 24 horas.',
      },
    ],
    gumroad: 'https://soyedgarnavarro.gumroad.com/l/antes-de-lanzar',
    cover: '/recursos/antes-de-lanzar.webp',
    tags: ['MetaAds', 'GoogleAds', 'Checklist'],
    date: '2026-11-15',
    featured: true,
  },
  {
    id: 'campanas-en-claro',
    title: 'Campañas en claro',
    format: 'Baraja de 54 cartas',
    totalCards: 54,
    description:
      '52 ideas que uso en mis campañas de Meta y Google, una por carta: anuncios, resultados, presupuesto y automatización.',
    includes: [
      '52 cartas y 2 comodines con instrucciones y un juego para equipos',
      'PDF para imprimir en casa en papel Carta, con marcas de corte y reverso',
      'El mismo PDF en papel A4',
      'Índice con todas las cartas',
    ],
    forWho: [
      'Si ya haces campañas en Meta o Google y quieres entender mejor lo que ves',
      'Si tienes un negocio o un equipo pequeño y quieres revisar tus campañas con un método',
    ],
    details: [
      'Cada carta explica una idea en dos líneas y te dice qué hacer con ella. No es un curso: es una baraja para tener al lado mientras trabajas. Sacas una carta, la aplicas en tu cuenta y sigues.',
      'El valor indica la dificultad: del As al 4 lo básico, del 5 al 9 el siguiente paso y del 10 al Rey lo avanzado. También sirve como baraja normal.',
      'Un aviso honesto: varias cartas son reglas de partida, no leyes. Donde no hay un número exacto, la carta lo dice y te pide comprobarlo con tus propios datos.',
    ],
    priceUsd: 0,
    pricingModel: 'pwyw',
    sampleCards: [
      {
        code: '2 · ANUNCIOS',
        front: 'Un anuncio agotado encarece la campaña aunque el público siga ahí.',
        back: 'Si sube la frecuencia y baja el clic durante varios días seguidos, rota el ángulo creativo antes de tocar la segmentación.',
      },
      {
        code: '6 · DATOS',
        front: 'Los clics baratos no pagan facturas si nadie convierte después.',
        back: 'Evalúa siempre el costo por cliente o contacto real, no solo el costo por clic en la plataforma.',
      },
      {
        code: '10 · AUTOMATIZACIÓN',
        front: 'Deja que la regla vigile, pero quédate con la decisión final.',
        back: 'Configura alertas simples cuando el costo supere tu techo y decide tú si pausas o ajustas la oferta.',
      },
    ],
    gumroad: 'https://soyedgarnavarro.gumroad.com/l/campanas-en-claro',
    cover: '/recursos/campanas-en-claro.webp',
    tags: ['MetaAds', 'GoogleAds', 'Automatización'],
    date: '2026-11-18',
    featured: true,
  },
  {
    id: 'pideselo-a-la-ia',
    title: 'Pídeselo a la IA',
    format: 'Mazo de 36 cartas',
    totalCards: 36,
    description:
      '32 instrucciones listas para copiar en ChatGPT o Claude: escribir anuncios, entender tus resultados, planear el presupuesto y automatizar tareas.',
    includes: [
      '32 cartas con instrucciones y 4 cartas sobre cómo pedirle cosas a la IA',
      'Un archivo de texto con todas las instrucciones para copiar y pegar',
      'PDF para imprimir en casa en papel Carta, con marcas de corte y reverso',
      'El mismo PDF en papel A4',
    ],
    forWho: [
      'Si usas ChatGPT o Claude y no sabes bien qué pedirle para tus campañas',
      'Si quieres que la IA te ahorre trabajo sin dejar de revisar lo que hace',
    ],
    details: [
      'En mi experiencia, cuando la IA responde algo genérico, casi siempre el problema está en lo que le pedimos. Solo cambias lo que va entre [corchetes] por tus datos.',
      'Cada carta trae un «Ojo» con lo que conviene revisar en la respuesta, porque la IA escribe con seguridad aunque se equivoque. El borrador lo hace ella. La decisión sigue siendo tuya.',
      'Las instrucciones funcionan en la versión gratuita de ChatGPT o de Claude. Del As al 4 no hace falta preparar nada; del 5 al 8 conviene tener a mano datos de tus campañas.',
    ],
    priceUsd: 0,
    pricingModel: 'pwyw',
    hasPromptPlayground: true,
    sampleCards: [
      {
        code: 'AS · CONTEXTO',
        front: 'Si la IA responde genérico, casi siempre faltó contexto de negocio.',
        back: 'Dale precio, público real y objeción principal antes de pedirle textos de anuncios.',
      },
      {
        code: '4 · DIAGNÓSTICO',
        front: 'Pídele hipótesis ordenadas por impacto, no una lista infinita.',
        back: 'Pega tus números de los últimos 7 días y pide solo 3 causas probables con qué dato revisar en cada una.',
      },
      {
        code: '8 · REVISIÓN',
        front: 'La IA escribe con seguridad aunque se equivoque.',
        back: 'Pídele siempre una sección de «qué podría estar mal en esta recomendación» antes de aplicar el cambio.',
      },
    ],
    gumroad: 'https://soyedgarnavarro.gumroad.com/l/pideselo-a-la-ia',
    cover: '/recursos/pideselo-a-la-ia.webp',
    tags: ['AgentesIA', 'Prompts', 'MetaAds'],
    date: '2026-11-20',
    featured: true,
  },
];

export function formatPrice(product: Pick<Product, 'priceUsd' | 'pricingModel'>): string {
  if (product.pricingModel === 'pwyw') return '$0+';
  if (product.priceUsd === 0) return 'Gratis';
  const amount = Number.isInteger(product.priceUsd)
    ? String(product.priceUsd)
    : product.priceUsd.toFixed(2).replace('.', ',');
  return `$${amount}`;
}

export function formatUsd(value: number): string {
  if (value === 0) return 'Gratis';
  const amount = Number.isInteger(value) ? String(value) : value.toFixed(2).replace('.', ',');
  return `$${amount}`;
}

const whatsappDigits = shop.whatsapp.replace(/\D/g, '');

export function whatsappLink(product: Product): string | null {
  if (!whatsappDigits) return null;
  const text = `Hola, Edgar. Descargué «${product.title}» y quiero hacer un aporte en bolívares.`;
  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(text)}`;
}

export const hasShop = products.length > 0;

export function productUrl(product: Product): string {
  return `/recursos/${product.id}/`;
}

export const featuredProducts = (() => {
  const featured = products.filter((p) => p.featured);
  return (featured.length ? featured : products).slice(0, 3);
})();
