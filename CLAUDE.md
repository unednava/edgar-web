# CLAUDE.md — Web de Edhatsu Lab (Edgar Navarro)

Contexto para futuras sesiones. Léelo antes de tocar nada.

## Quién es Edgar

Edgar Navarro, Paid Media Specialist en 4Geeks Academy (Venezuela). Más de 7 años en paid media,
growth marketing y análisis de datos para marcas de LATAM, España y EE. UU. (Banesco, Domino's,
Coca-Cola FEMSA, Avior Airlines, Honeywell, Cruz Roja, entre otras). Reducciones de CPA de más del 20 %.
Herramientas: Google Ads, Meta Ads, GA4, Looker Studio, n8n, LLMs y OpenRouter.
LinkedIn: https://www.linkedin.com/in/edgnavarros

Está creando una marca personal como **growth marketer** (nov. 2026: Edgar prefiere presentarse así
antes que como experto en IA; la IA es una herramienta más). Inspiración: fazt.dev (lo mismo, pero
para desarrollo con IA).

**Marca actual (dic. 2026): Edhatsu Lab.** La marca visible es «Edhatsu» / «Edhatsu Lab»;
`site.name = 'Edhatsu Lab'`, `site.brandShort = 'Edhatsu'` y `site.title =
'Edhatsu Lab · Campañas, datos y automatizaciones'`. El nombre personal **Edgar Navarro** se mantiene
en el saludo («Hola, soy Edgar Navarro»), `/sobre-mi/`, los mensajes de WhatsApp y el `Person` de
datos estructurados (`name: 'Edgar Navarro'`, `alternateName: ['Edhatsu', 'Edhatsu Lab']`).
Instagram es `@edhatsu` (`https://www.instagram.com/edhatsu/`); YouTube (`@esedgarnavarro`), LinkedIn
(`https://www.linkedin.com/in/edgnavarros`) y TikTok (`@esedgarnavarro`) siguen igual. WhatsApp: `+58 414 0277848`.

## Edhatsu Lab v2 (dic. 2026)

La web es un **laboratorio técnico abierto, buscable y modal-first**, 100 % estático (sin servidor ni frameworks de UI):

- **Concepto:** cuaderno de trabajo de campañas, datos y automatizaciones. Todo lo publicado
  (experimentos, videos, mazos, ensayos de Substack y bitácora) se reúne en un catálogo común con
  identidad visual propia por formato.
- **Experiencia modal-first (`LabModal.astro`):** todas las tarjetas (mazos, videos, experimentos,
  bitácora, Substack) y «Sobre mí» (`?modal=sobre-mi`) se abren en un `<dialog id="lab-modal">`
  nativo sin sacar al visitante de `/`, actualizando la URL con `?ficha=<id>` y manteniendo las
  rutas clásicas para SEO.
  - **Videos verticales bajo clic:** Reels/TikTok (reproductor oficial de TikTok) y futuros YouTube
    Shorts (`/shorts/`) muestran «▶ Reproducir aquí» (0 iframes al abrir), cambian a 2 columnas en
    escritorio al reproducirse, enlazan al mazo relacionado (`relatedDeck`) y desmontan el `<iframe>`
    al cerrar con `Esc`, `×` o clic fuera (con fallback para Safari/Firefox y retorno de foco).
  - **Mazos interactivos:** visor de cartas de muestra volteables con contador real del PDF
    completo (`totalCards`), pestaña de prompt editable en *Pídeselo a la IA* y barra inferior fija.
- **Dock flotante (`LabDock.astro`, oculto en `/bio/`):** lector de voz nativo del navegador
  (Web Speech API con selector de voz y velocidad `0.85x`–`2x`) y **Chat del Lab** sin servidor
  sobre `/search-index.json`.
- **Portada mobile-first:** cabecera compacta con filtros en vivo, propuesta de dos líneas («Un cuaderno
  abierto de pruebas.» + «Aquí comparto lo que funciona, lo que no y cuánto cuesta.»), tarjeta de última
  publicación, buscador instantáneo + «Preguntar IA», pastillas de formato y tema, feed inicial y bloque
  de Substack al final.
- **Organización en 4 pilares (+ `Todo`):** la navegación, las tarjetas destacadas y los filtros del catálogo se agrupan en 4 secciones claras, alineadas con la analogía musical (publicaciones sueltas = sencillos; cursos ordenados = álbumes con tracklist numerado; interruptor de vista = **Cuadrícula / Lista**):
  1. **Cursos (`/cursos/`):** series paso a paso con portada tipo disco, progreso guardado en el navegador (`localStorage`), botón «Empezar clase 01» / «Continuar» y tracklist numerado (`01`, `02`, `03`...) con clases disponibles y próximas atenuadas como «Próximamente» sin fechas fijas. En la portada cada curso aparece como una sola tarjeta. Borrador listo: `src/content/cursos/curso-google-ads.md` (`draft: true`).
  2. **Recursos (`/recursos/`):** antes «Mazos». Reúne los 3 mazos actuales (`antes-de-lanzar`, `campanas-en-claro`, `pideselo-a-la-ia`) y futuros kits, plantillas, checklists o prompts sin romper enlaces.
  3. **Lab (`/lab/`):** agrupa los **Experimentos** (`EXP-*`) y los **Videos sueltos** (Reels, TikTok, YouTube), conservando sus etiquetas propias por formato (`/videos/` sigue activo como directorio).
  4. **Bitácora (`/bitacora/`):** agrupa las **Notas** («Fuera de turno») y los **ensayos de Substack** (conservando su indicador de Substack `↗`).
- **Colecciones:** `src/content/{cursos,lab,videos,bitacora}` en Markdown (Astro Content Collections,
  definidas en `src/content.config.ts`). Los recursos/mazos vienen de `src/data/shop.ts` y los ensayos de
  Substack de `src/data/blog.ts` (RSS en compilación). Los archivos con `draft: true` se filtran en
  `getCatalog()` y en `getStaticPaths`.
- **Fichas con botón «Copiar para IA» (`CopyForAI.astro`):** cada ficha ofrece un resumen en
  Markdown listo para pegar en ChatGPT o Claude.
- **Mazos gratis / `$0+`:** los tres mazos (`antes-de-lanzar`, `campanas-en-claro`,
  `pideselo-a-la-ia`) tienen `priceUsd: 0`; «Antes de lanzar» es gratis y los otros dos son «paga
  lo que quieras» (`pricingModel: 'pwyw'`, se muestran como `$0+`). Se descargan con Gumroad Overlay
  y, si quieren aportar en bolívares, hay enlace opcional a WhatsApp.
- **Mentorías retiradas:** no existe `/mentorias/`; `public/_redirects` redirige `/mentorias` y
  `/mentorias/` con 301 a `/` para no romper enlaces viejos. No volver a enlazar Mentorías en menú,
  pie, portada ni `/bio/`.
- **Substack sin promesa semanal:** el copy dice «sin calendario fijo» y «cuando hay algo que valga
  la pena contar». No prometer envíos «una vez por semana» ni frecuencia fija.
- **Medición y seguridad:** **Cloudflare Web Analytics** activo en `Base.astro` (sin cookies ni
  banners, `site.cfAnalyticsToken`) y cabecera `Content-Security-Policy` (CSP) en `public/_headers`
  restringiendo marcos y scripts externos a YouTube, TikTok, Gumroad y Cloudflare Web Analytics.
- **Rutas generadas (18 páginas HTML):** `/`, `/lab/`, `/lab/<id>/`, `/videos/`, `/videos/<id>/`
  (5 videos), `/bitacora/`, `/bitacora/<id>/`, `/recursos/`, `/recursos/<id>/` (3 mazos),
  `/sobre-mi/`, `/bio/` y `/404.html`. Además: `/sitemap-index.xml`, `/search-index.json` (11 fichas)
  y `/_redirects`.

## Tono y estrategia (obligatorio en cualquier texto)

- Tranquilo, honesto y orgánico. Nada exagerado: sin "hazte rico con IA", sin "esto lo cambia todo",
  sin emojis de hype.
- Se muestra lo que funciona, lo que no y cuánto cuesta.
- Etapa inicial: la web prioriza credibilidad, contenido gratis y captar correos.
  Los **mazos** son gratis o `$0+` (pago opcional); no volver a ponerles precio fijo. Lo que se
  venda en el futuro debe ir solo en su ficha, sin promesas de resultados. No hay plan PRO.
- Idioma: español neutro.
- **Voz de Edgar (nov. 2026):** los textos se escriben con la skill `escribir-como-edgar`
  (artesano, no gurú: calmado, sin promesas, los problemas se llaman problemas, frases cortas).
  Titular clásico de la marca: "En marketing sobran las recetas mágicas." (la tira amarilla va en
  `mágicas`). En el Lab la portada usa la propuesta de dos líneas:
  "Un cuaderno abierto de pruebas." y
  "Aquí comparto lo que funciona, lo que no y cuánto cuesta."
- **No cambies el concepto visual, los textos ni el tono sin preguntar a Edgar.** Si algo es
  mejorable, propónlo primero.
- No añadas dependencias innecesarias: la web tiene que seguir siendo ligera.
- Pide confirmación antes de cualquier acción irreversible o que use sus cuentas
  (crear repos, desplegar, borrar archivos).

## Concepto visual (Edhatsu Lab v1)

Sistema visual de **laboratorio técnico**: retícula sutil de puntos, etiquetas y metadatos
monoespaciados, y dos atmósferas reales que cambian con el tema.

- **Retícula de puntos:** el `body` lleva un fondo de puntos sutil (`radial-gradient` con
  `--dot`, separación de 22 px) sobre papel `#f4f4f0` en Modo Día y sobre grafito `#0e1013` en
  Modo Noche. No quitarla: es la textura base del Lab.
- **Modo Día (por defecto): cuaderno técnico.** Fondo papel `#f4f4f0`, superficies blancas,
  texto `#141414`, líneas `#dcdcd5` y amarillo `#fcd812` como acento (`--hl`). Es el aspecto de
  cuaderno de campañas y datos.
- **Modo Noche (consola oscura).** Fondo `#0e1013`, superficies `#15181e`, texto `#f0f2f5`,
  acento amarillo `#fcd812` y azul de consola `#7cc4ff` (`--console`) para kickers y estados.
  Se activa con el botón sol/luna del encabezado, se guarda en `localStorage` (`theme`) y se
  aplica antes de pintar desde `Base.astro`.
- **Tipografía:** Plus Jakarta Sans alojada en la propia web (paquete
  `@fontsource-variable/plus-jakarta-sans`, solo latino y latino extendido; sin Google Fonts) para
  la lectura; **fuente monoespaciada del sistema (`--font-mono`) permitida y usada para códigos
  (`EXP-001`), fechas, etiquetas, contadores, pills y metadatos**. El texto de lectura larga no va
  en mono. Se mantiene el lenguaje sencillo para el público general (evitar jerga como CPA, LLM o
  "paid media" en textos explicativos; los nombres de herramientas y las etiquetas del Lab sí van).
- **Colores:** amarillo `#fcd812` + negro `#141414` + papel/grafito. El rojo `--warn` (`#a62b17` en
  claro, `#ff8e7a` en oscuro) se usa en estados de error/fallo; verde `--ok` para éxito y `--wip`
  para «en curso». **Paleta vino / verde oliva / rosa: descartada** (nov. 2026); no volver a proponerla.
- **Marca en encabezado y pie:** llama (`public/brand/llama.webp`, versión con borde claro que
  sirve en ambos modos) + «Edhatsu» + etiqueta amarilla `LAB` en monoespaciada. En el pie:
  «Edhatsu Lab», el lema (`site.motto`: «Lo que aprendí gastando presupuesto de verdad.») y los
  enlaces de secciones y redes.
- **Tarjetas diferenciadas por formato (`CatalogCard.astro`):** experimento con código, sello de
  estado y costo; video con plataforma, duración y «+ Archivo» si aplica; mazo con formato y precio
  (`Gratis` / `$0+`); Substack como lectura larga externa; bitácora con etiqueta `> FUERA DE TURNO`.
- **Interacción:** el buscador y los filtros de `CatalogExplorer.astro` funcionan en el navegador
  (texto, formato, etiquetas y enlace a `/lab/`). Los botones y tarjetas reaccionan al pulsar; con
  `prefers-reduced-motion` todo aparece sin animación. El video de YouTube usa reproductor ligero:
  el `<iframe>` de `youtube-nocookie` solo se carga al pulsar play/«Reproducir video».
- **Collage:** los toques de collage se conservan en `/sobre-mi/` (mano con pluma), la 404
  (hombre con bombilla) y la biblioteca de `public/collage/` / `assets-src/collage/` (126 piezas
  con licencia de Edgar; ver README). En la portada del Lab manda la retícula de puntos y el
  lenguaje de laboratorio, sin llenar de recortes. No usar ilustraciones chibi de Edgar (probadas y
  descartadas), ni versiones con Bulbasaur, ni el emblema de Cruz Roja (protegido).
- **Ubicación del avatar de Edgar:** `assets-src/avatar/` (no se publica). No colocarlo en la web
  sin preguntarle.
- **Logos de marcas** en `/sobre-mi/`, con sus colores originales sobre tarjetas blancas; Avior
  sobre su rojo de marca (`#c81414`). Cruz Roja no aparece.
- **Accesibilidad y contraste:** contrastes de texto ≥ 4.5:1 en ambos modos, foco visible
  (`:focus-visible`), enlace «Saltar al contenido», iconos decorativos con `aria-hidden="true"` y
  cero scroll horizontal en 375 px. El modo oscuro se aplica antes del primer pintado.
- **Barra superior:** translúcida con desenfoque, sólida con `prefers-reduced-transparency`. En
  móvil hay menú desplegable (☰) que se cierra con la X, Escape, tocar fuera o elegir enlace.
- **Que no parezca una plantilla genérica:** evitar etiquetas con punto decorativas sin propósito,
  filas de tres tarjetas con iconos en cuadraditos de color, sombras en todo, eslóganes vacíos
  («Sin humo», «A tu ritmo») y promesas en presente de lo que aún no existe. Los títulos de sección
  van sin punto final.

## Stack

- Astro 7 + TypeScript strict, sitio 100 % estático (`output: 'static'`).
- Sin frameworks de UI, sin Tailwind. CSS propio con variables en `src/styles/global.css`.
- Única integración: `@astrojs/sitemap`. Sin dependencias añadidas para el buscador ni el catálogo:
  JavaScript propio en los `.astro` (islas nativas) y `/search-index.json` generado en compilación.
- Contenido en **Astro Content Collections** (`src/content.config.ts`): colecciones `lab`, `videos`
  y `bitacora` con loader `glob` de Markdown. Los `draft: true` no se publican.
- Node 24.18.0 (fijado en `.node-version`). Es el que trae preinstalado Workers Builds; Astro 7 exige ≥ 22.23.4.

## Dónde se edita cada cosa

| Qué                                              | Archivo                         |
|--------------------------------------------------|---------------------------------|
| Textos, marca, lema y redes                      | `src/data/site.ts`              |
| Dirección de Substack (RSS y botones)            | `src/data/site.ts` → `site.substack` |
| Mazos: textos, precio (`Gratis` / `$0+`), Gumroad| `src/data/shop.ts`              |
| Catálogo unificado y etiquetas (`getCatalog`)    | `src/lib/catalog.ts`            |
| Índice estático de búsqueda                      | `src/pages/search-index.json.ts` → `/search-index.json` |
| Colecciones de contenido                         | `src/content.config.ts` y `src/content/{cursos,lab,videos,bitacora}/*.md` |
| Cursos paso a paso (borrador Google Ads)         | `src/content/cursos/<id>.md`, `src/pages/cursos/index.astro`, `src/pages/cursos/[id].astro` |
| Entrada de video (YouTube, TikTok, Reels)        | `src/content/videos/<id>.md`    |
| Experimento del Lab                              | `src/content/lab/<id>.md`       |
| Entrada de bitácora («Fuera de turno»)          | `src/content/bitacora/<id>.md`  |
| Últimos artículos de Substack (RSS)              | `src/data/blog.ts`              |
| Colores, retícula, tipografía y estilos base     | `src/styles/global.css`         |
| Portada (hero, buscador, bloque Substack)        | `src/pages/index.astro`         |
| Archivo completo `/lab/`                         | `src/pages/lab/index.astro`     |
| Directorio `/videos/` y fichas de video          | `src/pages/videos/index.astro`, `src/pages/videos/[id].astro` |
| Fichas de experimento y bitácora                 | `src/pages/lab/[id].astro`, `src/pages/bitacora/[id].astro` |
| Página de enlaces para redes (`/bio/`)           | `src/data/bio.ts` (enlaces, redes, textos) y `src/pages/bio.astro` |
| Página «Sobre mí» y sus textos                   | `src/pages/sobre-mi.astro`, `src/data/site.ts` (`about`, `journey`, `brands`) |
| Tienda de mazos y fichas                         | `src/pages/recursos/index.astro`, `src/pages/recursos/[id].astro`, `src/data/shop.ts` |
| Página 404                                       | `src/pages/404.astro`           |
| Iconos                                           | `src/components/Icon.astro`     |
| SEO, Open Graph, fuentes                         | `src/layouts/Base.astro`        |
| URL pública (`site`)                             | `astro.config.mjs`              |
| Imagen Open Graph (1200×630)                     | `public/og.png`, plantilla en `scripts/og.html` (regenerar con Chrome si cambia el texto) |
| Redirecciones                                    | `public/_redirects`             |
| Despliegue en Cloudflare                         | `wrangler.jsonc`                |
| Caché y cabeceras de seguridad                   | `public/_headers`               |

Componentes activos en `src/components/`: `Header`, `Footer`, `CatalogExplorer`, `CatalogCard`,
`LabModal`, `LabDock`, `FlipCards`, `PromptPlayground`, `CopyForAI`, `About`, `Newsletter`,
`ProductCard`, `BuyBox`, `Icon`. Páginas: `index`, `lab/index`, `lab/[id]`, `videos/index`,
`videos/[id]`, `bitacora/index`, `bitacora/[id]`, `recursos/index`, `recursos/[id]`, `sobre-mi`,
`bio`, `404` y el endpoint `search-index.json.ts`.

## Comandos

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # astro check (tipos) + astro build → dist/
npm test             # pruebas estáticas de dist/: node --test tests/site.test.mjs (0 dependencias)
npm run test:browser # pruebas reales en navegador headless (modal, video, foco, 375 px; 0 dependencias)
npm run preview      # sirve dist/ en local
```

`npm run build` tiene que terminar con **0 errores, 0 warnings y 0 hints** antes de hacer push.
Si aparecen avisos de colecciones vacías, revisar que existan los `_plantilla.md` con `draft: true`
en `src/content/lab/` y `src/content/bitacora/`; no borrarlos sin tener entradas reales.

`npm test` usa el corredor de pruebas que ya trae Node 24 (`node --test`), sin paquetes añadidos.
`tests/site.test.mjs` revisa sobre `dist/` las 12 páginas HTML, el sitemap, `/search-index.json`,
la redirección de `/mentorias`, las imágenes locales, el JSON-LD válido, los enlaces internos, el
buscador y los filtros de la portada, el bloque de Substack sin promesa semanal, las fichas de
mazos (`$0+`/`Gratis`, «Copiar para IA», Gumroad sin `?wanted=true`), `/bio/` y `og.png`
(`1200×630` con el texto alternativo de Edhatsu Lab). Conviene correrlo después de `npm run build`
(necesita `dist/` generado).

## Página de enlaces para redes (`/bio/`)

Es la página tipo Linktree para la biografía de las redes: una sola columna, sin menú ni pie largo
(solo botón de tema, la llama de `public/brand/llama.webp`, el nombre `Edhatsu Lab` en limpio sin
tira amarilla, los enlaces, las redes activas y el lema). El orden y los textos viven en
`src/data/bio.ts` (`bioLinks`):

1. **Edhatsu Lab** (`/`, botón destacado)
2. Substack (ensayos largos cuando hay algo que vale la pena, sin calendario fijo)
3. Directorio de videos (`/videos/`)
4. Antes de lanzar (Gratis)
5. Mazos y recursos (`$0+`)
6. WhatsApp (mensaje ya escrito, tomado de `shop.whatsapp`)

Después van las redes (`bioSocial`): YouTube (`https://www.youtube.com/@esedgarnavarro`), LinkedIn,
Instagram (`https://www.instagram.com/edhatsu/`, `@edhatsu`) y TikTok. **No incluye Mentorías.**
Un enlace con `href` vacío no aparece. La página es `src/pages/bio.astro`; el diseño sigue
`global.css` (destacado negro con texto blanco en claro y amarillo con negro en oscuro, foco
visible y `prefers-reduced-motion`).

## Blog y newsletter: Substack

Estado (dic. 2026): `site.substack = 'edgarnavarro.substack.com'`. Los botones «Suscribirme» llevan
a `/subscribe`. Hay un artículo publicado (`por-que-abro-este-espacio-y-que-es`), que llega al
catálogo como ficha de tipo `substack` (enlace externo) y a la tarjeta de última publicación.
El RSS se lee en compilación (`src/data/blog.ts`); si se quiere refrescar sin cambiar código, queda
pendiente un deploy hook diario de Cloudflare.

- **Sin promesa semanal:** no decir «una vez por semana» ni «cada semana». El copy actual del Lab:
  «Ensayos largos en Substack, sin calendario fijo», kicker «SUBSTACK · SIN CALENDARIO FIJO» y
  texto «Solo te escribo cuando hay un experimento, análisis o recurso que de verdad vale la pena.
  Sin envíos por cumplir.». No hay formulario incrustado de Substack.
- `site.substack` vacío: botones a LinkedIn y aviso de que la newsletter arranca pronto.

## Mazos y recursos (`/recursos`, activa)

Tienda Gumroad: https://soyedgarnavarro.gumroad.com (usuario `soyedgarnavarro`). Productos:
«Antes de lanzar» (gratis, 18 cartas), «Campañas en claro» (`$0+`, 54 cartas) y «Pídeselo a la IA»
(`$0+`, 36 cartas): mazos tamaño póker en PDF para imprimir. Portadas en `public/recursos/`
(1005×565); textos y precios en `src/data/shop.ts` → `products`. Si Edgar cambia algo en Gumroad,
actualizarlo también aquí. El WhatsApp (`+58 414 0277848`) está en `shop.ts`.

- **Precio:** `pricingModel: 'gratis'` → «Gratis»; `pricingModel: 'pwyw'` → `$0+` («paga lo que
  quieras»). Todos los productos actuales tienen `priceUsd: 0`. No volver a precios fijos en los
  mazos sin que Edgar lo apruebe.
- **Gumroad Overlay:** `BuyBox.astro` enlaza al producto normal de Gumroad y `gumroad.js` añade
  `?overlay=true`, abriendo el formulario/descarga encima de la web. **No añadir `?wanted=true`**
  (Gumroad se salta el modal y saca al visitante). El script de Gumroad solo se carga en las fichas
  de producto. Oculta `.logo-full` para que no deje hueco.
- **Botones de descarga:** «Descargar gratis» o «Descargar ($0+)». En los `$0+` hay además un
  enlace opcional «Aportar en bolívares» por WhatsApp; no se muestra precio en bolívares (la tasa
  cambia a diario).
- **«Copiar para IA»:** cada ficha incluye `CopyForAI.astro` con un resumen en Markdown (precio,
  enlace de descarga, descripción, qué incluye y detalles) para pegar en ChatGPT/Claude.
- **Ficha propia `/recursos/<id>/`:** ruta «Recursos / nombre», portada, formato, descripción,
  `CopyForAI`, `BuyBox`, «Qué incluye», «Para quién es», «Sobre este recurso» y «Otros recursos».
  La portada es la imagen al compartir (`image`, `imageAlt`, `imageWidth`, `imageHeight` en
  `Base.astro`); sin portada se usa `og.png`. Datos para buscadores: `Product` + `BreadcrumbList`.
  Las tarjetas (`ProductCard.astro`) son enteras un enlace a la ficha; muestran precio y
  «Ver recurso». El `id` es la dirección: no cambiarlo.
- **Tienda `/recursos/`:** rejilla de productos, bloque «Cómo descargar» y contacto por WhatsApp.
  Sin productos: sin enlace en menú, `noindex` y mensaje de preparación (filtro en `astro.config.mjs`).

## Mentorías (retiradas en Edhatsu Lab v1)

La página `/mentorias/` se retiró y ya no se genera. `public/_redirects` tiene:

```text
/mentorias / 301
/mentorias/ / 301
```

para redirigir enlaces viejos a `/`. No añadir enlaces a Mentorías en el menú, pie, portada,
`/bio/` ni textos nuevos. Las pruebas verifican que `dist/mentorias/index.html` no exista y que
`dist/_redirects` contenga las redirecciones.

## Colecciones de contenido y buscador

- `src/content/lab/*.md`: `code` (`EXP-001`), `title`, `date` (`YYYY-MM-DD`), `summary`,
  `status` (`funciono` | `fallo` | `en-curso`), `cost`, `hypothesis`, `result`, `tags`,
  `downloadUrl`/`downloadLabel` opcionales, `featured`, `draft`.
- `src/content/videos/*.md`: `title`, `date`, `platform` (`youtube` | `tiktok` | `instagram`),
  `url`, `youtubeId` opcional, `duration`, `summary`, `tags`, `downloadUrl`/`downloadLabel`
  opcionales, `featured`. La ficha `/videos/<id>/` muestra reproductor ligero si hay `youtubeId`
  (carga `youtube-nocookie.com` solo al pulsar), enlace a la plataforma, descarga si existe y
  «Copiar para IA».
- `src/content/bitacora/*.md`: `title`, `date`, `summary`, `category` (`videojuegos` | `personal` |
  `notas`), `tags`, `featured`, `draft`. Se muestra bajo «Fuera de turno».
- Los archivos `_plantilla.md` de `lab` y `bitacora` llevan `draft: true` y sirven para mantener
  las colecciones activas mientras están vacías; **no aparecen** en catálogo, búsqueda ni páginas.
  Al crear una entrada real, usar `draft: false` (o quitarlo) y mantener/eliminar la plantilla solo
  si ya hay al menos un archivo en esa carpeta.
- `getCatalog()` en `src/lib/catalog.ts` une lab + videos + mazos + Substack + bitácora, ordena por
  fecha descendente y calcula `searchText`, etiquetas y metadatos por tipo. `search-index.json`
  expone la lista sin el texto interno pesado; el filtrado ocurre en `CatalogExplorer.astro`
  (atributos `data-search`, `data-kind`, `data-tags` en cada `CatalogCard`).
- `/lab/` es el archivo completo con buscador y filtros; `/videos/` filtra solo videos; `/bitacora/`
  filtra solo bitácora y muestra estado vacío si aún no hay entradas.

## Cómo se publica

- Hosting: **Cloudflare Workers con static assets** (gratis), conectado al repo de GitHub mediante
  Workers Builds. Cada `git push` a `main` compila y publica sola la web.
- En el panel de Cloudflare: build command `npm run build`, deploy command `npx wrangler deploy`.
- Worker: `web` (cuenta edgar14np@gmail.com). URL pública: https://web.edgar14np.workers.dev
- El `name` de `wrangler.jsonc` tiene que coincidir con el nombre del Worker en Cloudflare (`web`).
- `wrangler.jsonc` indica que se sirva `./dist`. Wrangler no está en las dependencias: Cloudflare lo
  descarga al desplegar.
- Si cambia la URL pública (dominio propio), actualiza `site` en `astro.config.mjs` y la línea
  `Sitemap:` de `public/robots.txt`. `public/_redirects` se sirve tal cual desde `public/`.
- Edhatsu Lab v1 se está preparando en la rama `edhatsu-lab`; cuando Edgar apruebe el resultado, se
  integra a `main` y se verifica en vivo (incluida la redirección 301 de `/mentorias/`).

## Almacenamiento de archivos (Cloudflare R2)

- **Bucket:** `edhatsu-media` (región `ENAM`, clase `Standard`).
- **URL pública temporal (`r2.dev`):** `https://pub-76053d042809494983db76db7178f6c9.r2.dev` (habilitada en `img-src` de `public/_headers`).
- **Uso previsto:** descargas PDF de recursos e imágenes (con CORS de lectura `GET`/`HEAD` para `https://web.edgar14np.workers.dev` y `http://localhost:4321`).
- **Nota:** cuando se active el dominio propio, reemplazar la URL temporal por el subdominio definitivo (por ejemplo `media.edhatsu.com`).

## Dominio propio (preparado, no activado)

1. Comprar el dominio en Cloudflare Registrar (queda ya en la misma cuenta).
2. Workers & Pages → el worker `web` → Settings → Domains & Routes → Add → Custom domain →
   escribir el dominio (p. ej. `edhatsu.com`). Cloudflare crea el DNS y el certificado.
3. Opcional: añadir también `www.` y redirigirlo al dominio principal (Rules → Redirect Rules).
4. Cambiar `site` en `astro.config.mjs` y la línea `Sitemap:` en `public/robots.txt`, commit y push.
5. Opcional: desactivar la URL `*.workers.dev` en Settings → Domains & Routes para evitar contenido duplicado.

## Skills de diseño instaladas (`.claude/skills/`)

- `apple-design`: de Emil Kowalski (github.com/emilkowalski/skills, commit f1090be, licencia MIT).
- `apple-design-hig`: de Dick Wu (github.com/dickwu/apple-design-skill, commit ff4ebdd); se omitió
  su script `scripts/pull-hig.mjs`.
- `escribir-como-edgar`: la voz de Edgar para cualquier texto (copia de la skill de su cuenta de
  Claude, nov. 2026).
- Son una referencia, no un mandato: **no sustituyen el concepto visual descrito arriba** ni las
  reglas de tono. Cualquier propuesta que salga de ellas se consulta antes con Edgar.

## Accesibilidad (ya revisado; mantenerlo)

- Contraste de texto AA/AAA en ambos modos (Modo Día y Modo Noche); bordes de campos ≥ 3:1.
- Foco visible (`:focus-visible`, color de acento) y enlace «Saltar al contenido».
- Página 404 propia (`src/pages/404.astro`), servida por Cloudflare gracias a
  `"not_found_handling": "404-page"` en `wrangler.jsonc`.
- Datos estructurados `Person` (JSON-LD) en `Base.astro` para buscadores.
- Los iconos son decorativos (`aria-hidden`) cuando el texto de al lado da el significado.
- Imágenes decorativas con `alt=""`; miniaturas de video con el título en el botón/enlace.
- En móvil (375 px) no debe haber scroll horizontal en ninguna página.
- Transiciones y animaciones respetan `prefers-reduced-motion`.
