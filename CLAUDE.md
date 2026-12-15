# CLAUDE.md — Web de Edhatsu (Edgar Navarro)

Contexto para futuras sesiones. Léelo antes de tocar nada.

## Quién es Edgar

Edgar Navarro, Paid Media Specialist en 4Geeks Academy (Venezuela). Más de 7 años en paid media,
growth marketing y análisis de datos para marcas de LATAM, España y EE. UU. (Banesco, Domino's,
Coca-Cola FEMSA, Avior Airlines, Honeywell, Cruz Roja, entre otras). Reducciones de CPA de más del 20 %.
Herramientas: Google Ads, Meta Ads, GA4, Looker Studio, n8n, LLMs y OpenRouter.
LinkedIn: https://www.linkedin.com/in/edgnavarros

Está creando una marca personal como **growth marketer** (nov. 2026: Edgar prefiere presentarse así
antes que como experto en IA; la IA es una herramienta más). Antes se planteó como **marketing real con IA**: paid media, datos y automatización
explicados en videos de YouTube de ~7 minutos, con números reales y plantillas de n8n descargables.
Inspiración: fazt.dev (lo mismo, pero para desarrollo con IA).

## Tono y estrategia (obligatorio en cualquier texto)

- Tranquilo, honesto y orgánico. Nada exagerado: sin "hazte rico con IA", sin "esto lo cambia todo",
  sin emojis de hype.
- Se muestra lo que funciona, lo que no y cuánto cuesta.
- Etapa inicial: la web prioriza credibilidad, contenido gratis y captar correos.
  **Cambio de nov. 2026 (decisión de Edgar):** se pueden vender **recursos** (plantillas, guías,
  automatizaciones) en la tienda `/recursos`. Solo ahí hay precios; el resto de la web no vende.
  **Mentorías (nov. 2026, decisión de Edgar):** página `/mentorias/` con tres mentorías uno a uno
  (anuncios en Meta y Google, hacer crecer tu negocio, marketing con IA), $40 USD la sesión de 1 hora
  por Google Meet. Se reservan en su calendario de Google; el pago se coordina después (dólares con
  tarjeta o bolívares a la tasa del día). Sin promesas de resultados (bloque "Lo que no te prometo").
  Sigue sin haber plan PRO.
- Idioma: español neutro.
- **Voz de Edgar (nov. 2026):** los textos se reescribieron con la skill `escribir-como-edgar`
  (artesano, no gurú: calmado, sin promesas, los problemas se llaman problemas, frases cortas).
  Úsala para cualquier texto nuevo. Titular actual: "En marketing sobran las recetas mágicas." (la tira
  amarilla va en `mágicas`; el `h1` va corto a propósito). El resto del mensaje vive en la entradilla:
  empieza por "Y falta gente que te muestre lo que pasa cuando de verdad inviertes dinero" y sigue
  con "Soy growth marketer: llevo más de 7 años con presupuesto real en Meta y Google…".
  El Hero tiene una sola llamada principal ("Suscribirme gratis") y el enlace "Conoce mi recorrido";
  no vuelvas a meter "Ver recursos" ahí (ya está en el menú y en su bloque).
  En la introducción se presenta como "growth marketer" y lo explica en la misma frase.
- **No cambies el concepto visual, los textos ni el tono sin preguntar a Edgar.** Si algo es mejorable,
  propónlo primero.
- No añadas dependencias innecesarias: la web tiene que seguir siendo ligera.
- Pide confirmación antes de cualquier acción irreversible o que use sus cuentas
  (crear repos, desplegar, borrar archivos).

## Concepto visual

Rediseño (nov. 2026), hecho con las skills `apple-design` y `apple-design-hig`.
**El público no es técnico**: nada de referencias a programación (sin fuentes monoespaciadas,
sin `nombres_con_guiones`, sin nombres de archivo, sin jerga como CPA, LLM o "paid media").

- Tono visual: **amigable y elegante, con toques de collage** (nov. 2026, pedido por Edgar).
  Fondo gris papel `#f2f2ef`, esquinas redondeadas, botones en forma de píldora. Casi todo va
  plano (filas, listas, bordes finos); la única tarjeta con sombra es la animación del inicio.
- **Collage, solo "toques"** (Edgar eligió esto frente a un collage completo): 1 recorte por
  sección, algo girado y con sombra de papel (clase `.cutout`, giro con `--rot`), y una tira de
  papel amarillo detrás de **una** palabra (clase `.hl`) en el titular, la newsletter y la 404.
  No llenar la web de piezas ni poner tiras en todos los títulos.
  Piezas en uso (`public/collage/`): bombilla con estrellas (inicio, asomando sobre la tarjeta),
  mano con pluma (sobre el lema de "Sobre mí"), diana (adelanto de mentorías), mujer con lupa y
  gráfica (página de mentorías), megáfono / lupa / cerebro (temas de "De qué
  hablo", definidos en `topics[].cutout`), pila de libros ("Junto a cada video"), bocadillo con
  boca (newsletter) y hombre con bombilla (404).
  **Biblioteca de recortes:** `assets-src/collage/` (no se publica), 126 piezas de 10 láminas en
  `lamina-1/` … `lamina-10/`, con `catalogo-lamina-N.webp` para verlas de un vistazo y un
  `README.md` con todos los nombres (megáfonos, lupas, manos, móviles, laptops, cámaras, trofeo,
  reloj, cohete, Mona Lisa, mujer con lupa, diana, embudo, imán, cronómetro, ojo, microscopios, etc.). Edgar **tiene licencia** de las láminas; se
  excluyeron las piezas con marca de agua de bancos de imágenes (detalle en ese README).
  `main` tiene `overflow-x: clip` para que ningún recorte cause scroll horizontal.
- **Que no parezca hecha con IA ni con plantilla** (revisión de nov. 2026). No volver a meter:
  etiquetas tipo píldora con punto encima del título; texto verde pequeño encima de cada sección;
  filas de tres tarjetas con icono en un cuadradito de color; tiras de "número grande sobre texto
  pequeño"; miniaturas de video de relleno; sombras o brillos en todo. En los textos, evitar las
  cadencias típicas: grupos de tres por costumbre, "no solo X, también Y", titulares con dos puntos
  que "revelan", eslóganes vacíos ("Sin humo", "A tu ritmo"). Los títulos de sección van sin punto.
  **Nunca prometer en presente lo que aún no existe** (videos, plantillas, newsletter): en futuro.
  Lo que más humaniza la web y falta: un caso real con sus números.
- Mientras `site.substack` esté vacío, los botones principales llevan a LinkedIn (`primaryCta`
  en `site.ts`) y la sección de newsletter dice que arranca pronto; al pegar la dirección cambia sola.
- **Modo claro por defecto.** El oscuro (fondo `#121212`) se activa con el botón de luna/sol del
  encabezado; se guarda la elección en el navegador (`localStorage`) y se aplica antes de pintar.
  En oscuro, los recortes llevan un contorno claro sutil (`--paper-shadow`) para no perderse.
- **Colores: amarillo y negro del collage** (el verde anterior se retiró en nov. 2026). Botones y
  enlaces en negro `#141414` (en oscuro, botones amarillos con texto negro); amarillo `#fcd812`
  (`--hl`) para tiras y el botón de play; el rojo `--warn` (`#9c301e`) ya no se usa porque era
  de los rayos de la gráfica de ejemplo.
  **Paleta vino / verde oliva / rosa: probada en la vista previa y descartada** (nov. 2026).
  Edgar prefiere el amarillo y negro; no volver a proponerla.
- Tipografía única: **Plus Jakarta Sans** alojada en la propia web (paquete `@fontsource-variable/plus-jakarta-sans`, solo subconjuntos latino y latino extendido; sin Google Fonts), 18 px de base; títulos con tracking negativo.
- Elemento distintivo: **desde nov. 2026 es el reproductor del video protagonista** en la portada
  (miniatura e imagen de marca, sin cargar nada de YouTube hasta el clic). Antes era la tarjeta
  animada "Así cuida la IA una campaña": una gráfica de clientes por semana (SVG propio,
  sin librerías) que se dibujaba sola con tres pasos y botón para repetir. Ya no se muestra en la
  web; el componente y sus textos (`heroExample` en `site.ts`) siguen en el repo por si Edgar quiere
  recuperarla. Aquella tarjeta **no llevaba dinero, precios ni signos de moneda**.
- Movimiento sutil: botones y tarjetas que reaccionan al pulsar; el video solo se carga al hacer clic.
  Con `prefers-reduced-motion` todo aparece sin animación.
- Barra superior translúcida (desenfoque), sólida con `prefers-reduced-transparency`.
- **Menú en móvil** (≤ 760 px): botón ☰ que despliega los enlaces bajo la barra (se cierra con
  la X, Escape, tocar fuera o elegir un enlace). En ≤ 560 px el botón "Suscribirme" de la barra
  pasa al final del menú, porque no caben todos los botones. Los enlaces que se añadan en
  `Header.astro` salen solos en escritorio y en el menú.
- **Logo (nov. 2026):** llama amarilla con borde negro y flecha roja hacia arriba + "Edhatsu"
  en Plus Jakarta Sans 800. La marca de la web es **Edhatsu** (`site.name`, logo, títulos,
  `og:site_name` e imagen para redes); el nombre personal **Edgar Navarro** se mantiene en el
  saludo ("Hola, soy Edgar Navarro"), `/sobre-mi/`, los mensajes de WhatsApp y el `Person` de
  datos estructurados como `name` (con `alternateName: 'Edhatsu'`). El Instagram es
  `@edhatsu` (`https://www.instagram.com/edhatsu/`); YouTube, LinkedIn y TikTok siguen igual. En la web: la llama como imagen (`public/brand/llama.webp`, versión
  con borde claro, sirve en claro y oscuro) y el nombre como texto. Va en el encabezado, en el
  pie de página, en el favicon (`favicon.png`, `apple-touch-icon.png`)
  y en la imagen para redes. Originales en `assets-src/logo/` (horizontal claro/oscuro, con y sin
  el lema "Lo que aprendí gastando presupuesto de verdad.", icono cuadrado).
  El lema (`site.motto` en `site.ts`) va en el pie de página, bajo el logo, y en la imagen para redes.
  El saludo del inicio va solo en texto (la llama se quitó de ahí para no repetirla con la del
  encabezado); cuando haya foto de Edgar, va junto al saludo.
- **Ilustraciones chibi de Edgar: probadas y descartadas** (nov. 2026). Se colocaron en el
  encabezado, el saludo, "Sobre mí", la newsletter, la 404 y la imagen para redes, y a Edgar no
  le gustó; se quitaron todas. Los archivos siguen en el historial de git (commit `71cb0eb`,
  carpeta `public/edgar/`). No volver a ponerlas salvo que Edgar lo pida. Las versiones con
  Bulbasaur no deben usarse nunca (personaje de Pokémon, con derechos de autor).
- **Avatar de Edgar (nov. 2026):** ilustraciones en estilo cómic en `assets-src/avatar/` (no se
  publica): 5 expresiones (riendo, enojado, dudando, pulgar arriba, sorprendido) y, en `pngtuber/`,
  dos juegos (`con-mano/` y `sin-mano/`) de 4 posiciones de boca con el mismo encuadre (boca cerrada,
  boca en «o», hablando, hablando fuerte); `sin-mano/` tiene además dos de parpadeo (ojos cerrados).
  PNG 1024×1024 con el halo blanco del borde ya corregido (detalle en su README). Edgar las agregó a los
  recursos del proyecto; **no están en la web**. Antes de colocarlas en alguna parte, preguntarle.
- Logos de marcas en "Sobre mí", con sus colores originales sobre tarjetas blancas (en ambos modos).
  Sacados de la web oficial de cada marca; Edgar confirmó que puede mostrarlos. Avior solo publica su
  logo en blanco, por eso va sobre su rojo de marca (`#c81414`). **Cruz Roja no aparece**: su emblema
  está protegido (Convenios de Ginebra) y requiere autorización expresa.
- Todos los contrastes de texto ≥ 4.5:1 en ambos modos (valores en `global.css`).
- Orden de la portada (nov. 2026, rediseño aprobado por Edgar; **5 bloques**):
  1. **Presentación + video protagonista + marcas**: saludo, titular y presentación a la izquierda y,
     a la derecha, el reproductor ligero del video (`3JMs-EYPVlE`, `featuredVideo` en
     `src/data/videos.ts`) con la miniatura real; el `<iframe>` de `youtube-nocookie` solo se carga
     al pulsar play. Al pie, la tira compacta con las 6 marcas.
  2. **Blog**: lo último de Substack (solo si hay artículos).
  3. **Recursos**: adelanto de la tienda (solo si hay productos).
  4. **Mentorías**: adelanto de las tres mentorías.
  5. **Newsletter**: invitación a suscribirse.
  La gráfica animada de ejemplo, "De qué hablo" y "Los primeros videos" salieron de la portada
  (sus componentes `Hero` antiguo, `Topics.astro` y `Videos.astro` siguen en el repo, sin usar).
  Páginas aparte: `/sobre-mi/` (el "Sobre mí" completo), `/recursos` (tienda), `/mentorias/` y
  `/bio/` (enlaces para redes).
- Voz y estructura inspiradas en cómo comunica Vilma Núñez (adaptadas, no copiadas): saludo personal
  al inicio, tuteo cercano, lema propio visible ("Lo que funciona, lo que no y cuánto cuesta"),
  cada tema con su "qué" y su "cómo", recorrido real en pasos y newsletter como invitación ("¿Te sumas?").
  Tono **modesto**: Edgar comparte lo que aprende; no se presenta como mentor ni gurú.
  Sin mayúsculas de hype, sin ventas y sin cifras de audiencia que aún no existen.
  Recorrido: solo hechos que Edgar confirmó. Empezó en **Conversion Moe**, una agencia de campañas
  de conversión (nombre confirmado por Edgar).

## Stack

- Astro 7 + TypeScript strict, sitio 100 % estático (`output: 'static'`).
- Sin frameworks de UI, sin Tailwind. CSS propio con variables en `src/styles/global.css`.
- Única integración: `@astrojs/sitemap`.
- Node 24.18.0 (fijado en `.node-version`). Es el que trae preinstalado Workers Builds; Astro 7 exige ≥ 22.23.4.

## Dónde se edita cada cosa

| Qué                                              | Archivo                         |
|--------------------------------------------------|---------------------------------|
| Todos los textos, marcas y redes                 | `src/data/site.ts`              |
| Dirección de Substack (blog y newsletter)        | `src/data/site.ts` → `site.substack` |
| Videos (añadir al principio de la lista)         | `src/data/videos.ts`            |
| Video protagonista de la portada                 | `src/data/videos.ts` → `featuredVideo` (id de YouTube, título y nota) |
| Próximos videos (si `videos` está vacío)         | `src/data/videos.ts` → `upcoming` |
| Página completa "Sobre mí" (`/sobre-mi/`)         | `src/pages/sobre-mi.astro` (textos en `site.ts` → `about`, `journey`, `brands`) |
| Página de enlaces para redes (`/bio/`)    | `src/data/bio.ts` (enlaces, redes, textos y logo de la llama) |
| Colores, tipografía, estilos base                | `src/styles/global.css`         |
| Orden de las secciones                           | `src/pages/index.astro`         |
| Textos de la animación del inicio                | `src/data/site.ts` → `heroExample` (la gráfica y sus tiempos en `Hero.astro`) |
| Saludo e introducción del inicio                 | `src/data/site.ts` → `site.greeting`, `site.intro` |
| Botón principal (LinkedIn o newsletter)          | `src/data/site.ts` → `primaryCta` |
| Texto y lema de "Sobre mí"                       | `src/data/site.ts` → `about` |
| Recorrido en "Sobre mí"                          | `src/data/site.ts` → `journey` |
| Temas ("De qué hablo")                           | `src/data/site.ts` → `topics` |
| Lo que traerá cada video                         | `src/data/site.ts` → `extras` |
| Página de error                                  | `src/pages/404.astro`           |
| Productos de la tienda y número de WhatsApp      | `src/data/shop.ts`              |
| Mentorías: textos, precio, enlace del calendario | `src/data/mentoring.ts` (`booking` vacío = no aparecen) |
| Logos de marcas (archivos en `public/logos/`)    | `src/data/site.ts` → `brands` |
| Recortes de collage                              | `public/collage/` (biblioteca completa en `assets-src/collage/`, ver su README) |
| Palabra con tira amarilla en el titular          | `src/data/site.ts` → `site.headlineHighlight` |
| Textos de la newsletter                          | `src/data/site.ts` → `newsletter` |
| Iconos                                           | `src/components/Icon.astro`     |
| SEO, Open Graph, fuentes                         | `src/layouts/Base.astro`        |
| URL pública (`site`), integraciones              | `astro.config.mjs`              |
| Imagen Open Graph (1200×630)                     | `public/og.png`, plantilla en `scripts/og.html` (rehacerla cuando cambie el titular; el texto alternativo está en `Base.astro`) |
| Despliegue en Cloudflare                         | `wrangler.jsonc`                |
| Caché y cabeceras de seguridad                   | `public/_headers`               |

Componentes en `src/components/`: Header, Hero, About, Topics, Videos, ShopTeaser, ProductCard,
Newsletter, Footer, Icon, BuyBox, Blog, MentoringTeaser. Páginas: `index`, `sobre-mi`, `bio`,
`recursos/index`, `recursos/[id]` (una por producto), `mentorias`, `404`. `Topics.astro` y
`Videos.astro` siguen en el repo aunque la portada ya no los usa.

## Comandos

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # astro check (tipos) + astro build → dist/
npm test          # pruebas del sitio: node --test tests/site.test.mjs (0 dependencias)
npm run preview   # sirve dist/ en local
```

`npm run build` tiene que terminar con 0 errores, 0 warnings y 0 hints antes de hacer push.

`npm test` usa el corredor de pruebas que ya trae Node 24 (`node --test`), sin paquetes añadidos.
`tests/site.test.mjs` revisa sobre `dist/` las 9 páginas y el sitemap, que las imágenes referidas
estén, el JSON-LD válido, los enlaces internos, el Gumroad Overlay, el calendario incrustado de
mentorías, los enlaces de `/bio/` y el orden de los bloques de la portada (video protagonista →
blog → recursos → mentorías → newsletter). Conviene correrlo después de `npm run build` (necesita
`dist/` generado).

## Página de enlaces para redes (`/bio/`, activa desde nov. 2026)

Es la página tipo Linktree que Edgar pone en la biografía de sus redes sociales: una sola columna,
**sin menú ni pie largo** (solo un botón de sol/luna, la llama de `public/brand/llama.webp`, el
nombre, los enlaces y, al final, las redes activas y el lema). Entra en el sitemap y las pruebas la
revisan como una página más.

El orden y los textos se editan en **`src/data/bio.ts`** (`bioLinks`):

1. Mi web (`/`, es el botón destacado)
2. Substack
3. Antes de lanzar (Gratis)
4. Recursos
5. Mentorías 1 a 1
6. WhatsApp (con el mensaje ya escrito, tomado de `shop.whatsapp`)

Después van las redes (`bioSocial`): **YouTube ya está activo
(`https://www.youtube.com/@esedgarnavarro`)**, además de LinkedIn, Instagram
(`https://www.instagram.com/edhatsu/`, `@edhatsu`) y TikTok. En `/bio/` la cabecera muestra solo
"Edhatsu" (`bio.nameHighlight` vacío, sin tira amarilla). Un enlace con
`href` vacío no aparece, así que basta con rellenarlo en `src/data/site.ts` (`site.social.*`) para
que salga. La página es `src/pages/bio.astro`; el diseño sigue `global.css` (destacado negro con
texto blanco en claro y amarillo con negro en oscuro, foco visible y `prefers-reduced-motion`).

## Cómo se publica

- Hosting: **Cloudflare Workers con static assets** (gratis), conectado al repo de GitHub
  mediante Workers Builds. Cada `git push` a `main` compila y publica sola la web.
- En el panel de Cloudflare: build command `npm run build`, deploy command `npx wrangler deploy`.
- Worker: `web` (cuenta edgar14np@gmail.com). URL pública: https://web.edgar14np.workers.dev
- El `name` de `wrangler.jsonc` tiene que coincidir con el nombre del Worker en Cloudflare (`web`).
- `wrangler.jsonc` indica que se sirva `./dist`. Wrangler no está en las dependencias:
  Cloudflare lo descarga al desplegar.
- Si cambia la URL pública (dominio propio), actualiza `site` en `astro.config.mjs`
  y la línea `Sitemap:` de `public/robots.txt`.

## Dominio propio (preparado, no activado)

1. Comprar el dominio en Cloudflare Registrar (queda ya en la misma cuenta).
2. Workers & Pages → el worker `web` → Settings → Domains & Routes → Add → Custom domain →
   escribir el dominio (p. ej. `edgarnavarro.com`). Cloudflare crea el DNS y el certificado.
3. Opcional: añadir también `www.` y redirigirlo al dominio principal (Rules → Redirect Rules).
4. Cambiar `site` en `astro.config.mjs` y la línea `Sitemap:` en `public/robots.txt`, commit y push.
5. Opcional: desactivar la URL `*.workers.dev` en Settings → Domains & Routes para evitar contenido duplicado.

## Blog y newsletter: Substack (activo: https://edgarnavarro.substack.com)

Estado (nov. 2026): `site.substack = 'edgarnavarro.substack.com'`. Los botones "Suscribirme" llevan a
`/subscribe`. Edgar cambió la dirección al empezar (antes era `edgar14np.substack.com`); si la cambia
otra vez, se toca solo esa línea en `src/data/site.ts`. Ya hay un artículo publicado
(`por-que-abro-este-espacio-y-que-es`), así que el enlace "Blog" (menú y pie) y la sección
"Lo último del blog" aparecen, con los artículos que traiga el RSS.

Edgar eligió **Substack** (nov. 2026) con un **botón que lleva a Substack** (no un formulario
dentro de la web). Cómo funciona `site.substack` (`src/data/site.ts`; vale con o sin `https://`
y también un dominio propio):
- Con dirección: botones "Suscribirme" → `<dirección>/subscribe`, sección newsletter con "¿Te sumas?"
  y datos para buscadores (`sameAs`) con el Substack.
- Vacía: botones a LinkedIn y "La newsletter arranca pronto".

Descartado a propósito: el formulario incrustado de Substack (iframe con su estilo, no respeta el
diseño ni el modo oscuro) y el envío del correo a su API no documentada (puede romperse sin aviso).

**Sección "Lo último del blog"** (`src/components/Blog.astro`, datos en `src/data/blog.ts`), entre
la tienda y la newsletter: muestra los 3 últimos artículos. Se llena sola leyendo el RSS de
Substack (`<dirección>/feed`) al compilar, o con `manualPosts` si se quieren elegir a mano.
Solo se actualiza al volver a publicar la web (un push a main). Sin artículos, no aparece.

## Tienda de recursos (`/recursos`, activa desde nov. 2026)

Tienda de Gumroad: https://soyedgarnavarro.gumroad.com (usuario `soyedgarnavarro`). Productos en la web:
"Antes de lanzar" (gratis, 18 cartas), "Campañas en claro" ($12, 54 cartas) y "Pídeselo a la IA"
($9, 36 cartas): mazos tamaño póker en PDF para imprimir. Textos sacados de su ficha en Gumroad;
portadas en `public/recursos/` (copiadas de Gumroad, 1005×565). Si Edgar cambia precio o textos en
Gumroad, hay que cambiarlos también en `shop.ts`. El número de WhatsApp (`+58 414 0277848`) está
configurado en `shop.ts`, así que "Cómo comprar" muestra las dos opciones.

La web solo **muestra** los recursos con diseño de tienda; el cobro lo sigue haciendo Gumroad o
Edgar por WhatsApp, pero ya no hace falta salir de la página:
- **En dólares (Gumroad Overlay):** en la ficha, "Comprar en dólares" (y "Descargar gratis" en
  los gratis) abre la ventana de Gumroad **encima de la propia página**. Se arma con
  `gumroad.js` y un enlace normal al producto en Gumroad (`href={p.gumroad}` en `BuyBox.astro`):
  el script añade `?overlay=true` y abre el formulario de pago/descarga sin salir de la web.
  **No añadir `?wanted=true` al enlace**: con ese parámetro Gumroad se salta el modal y manda al
  visitante a su propia página. Gumroad cobra y envía el PDF por correo como siempre. El script
  solo se carga en las fichas de producto: la portada y la tienda quedan sin JavaScript externo.
  Al abrir el modal, Gumroad inyecta un `<span class="logo-full"></span>` vacío dentro del botón;
  se oculta con `.actions :global(.logo-full) { display: none; }` para que no deje 8 px de hueco.
- **En bolívares (panel desplegable):** "Pagar en bolívares" despliega un panel en la misma ficha
  con el precio de referencia en USD, cómo se paga a tasa del día y un botón a **WhatsApp**
  (`+58 414 0277848`) con el mensaje listo ("Quiero comprar «X» ($19 USD) y pagar en bolívares").
  Edgar responde con el monto del día. **El precio en la web va solo en dólares**: la tasa cambia
  casi a diario.
- Precio 0 → "Gratis" y botón "Descargar gratis" (sin opción de bolívares).

**Cada producto tiene su propia página: `/recursos/<id>/`** (nov. 2026, pedido por Edgar),
generada desde `src/pages/recursos/[id].astro`. Contiene: ruta "Recursos / nombre", ficha
(formato, nombre, descripción), bloque de compra (`BuyBox.astro`: precio en USD, "Comprar en
dólares" → Gumroad y "Pagar en bolívares" → WhatsApp), "Qué incluye", "Para quién es",
"Sobre este recurso", "Cómo comprar" (no en los gratis) y "Otros recursos". Con portada: imagen a
la izquierda; sin portada: ficha y compra lado a lado (el nombre no se repite). La portada es
también la imagen al compartir el enlace: se pasa a `Base.astro` con `image`, `imageAlt`,
`imageWidth` e `imageHeight` (1005×565), que emiten `og:image:width` y `og:image:height`. Sin esas
props, la imagen general `og.png` declara sus 1200×630. Datos para buscadores `Product` + `BreadcrumbList`.
Las tarjetas (`ProductCard.astro`, en la tienda, el adelanto y "Otros recursos") son enteras un
enlace a la página del producto y muestran precio y "Ver recurso"; los botones de compra solo
están en la página del producto. El `id` es la dirección: no cambiarlo una vez publicado.

Dónde se edita: `src/data/shop.ts` → `products` (id, title, format, description, includes,
forWho y details opcionales, priceUsd, gumroad, cover opcional en `public/recursos/` 1005×565,
featured) y `shop.whatsapp` (número con código de país; vacío = sin botón de bolívares).
Componentes: `ProductCard.astro`, `BuyBox.astro`, `ShopTeaser.astro` (adelanto con hasta 3
destacados en la principal, tras los videos), `src/pages/recursos/index.astro` (todos los
productos + "Cómo comprar") y `src/pages/recursos/[id].astro` (página de cada producto).

Mientras `products` esté vacío: sin enlace "Recursos" en el menú, sin adelanto en la principal,
`/recursos` dice que los primeros están en preparación, lleva `noindex` y no entra en el sitemap
(filtro en `astro.config.mjs`). Sin imagen de portada, la tarjeta usa una portada tipográfica con
el nombre (que entonces no se repite debajo). Nunca publicar productos de ejemplo.

WhatsApp configurado en `src/data/shop.ts` (`+58 414 0277848`) para pagos en bolívares y consultas.

## Mentorías (`/mentorias/`, activa desde nov. 2026)

Tres mentorías uno a uno de 1 hora por Google Meet a $40 USD: anuncios en Meta y Google, hacer
crecer tu negocio y marketing con IA. El contenido vive en `src/data/mentoring.ts` (`mentoring`,
`plans` y `hasMentoring`); la página es `src/pages/mentorias.astro`.

- **Calendario dentro de la web:** `mentoring.bookingEmbed` (versión embebible del mismo
  Appointment Schedule de Google Calendar) se incrusta en la página y el botón "Ver horarios"
  salta a `#reservar`. `mentoring.booking` es el enlace normal para abrirlo en otra pestaña, como
  respaldo. Se reserva día y hora ahí; el pago se coordina después.
- **Consultas por WhatsApp:** el número de `shop.whatsapp` (`+58 414 0277848`) con mensaje ya
  escrito (`mentoringWhatsappLink()` en `mentoring.ts`) aparece junto al precio, en cada una de las tres
  mentorías y en el pie de dudas (antes ese enlace llevaba a LinkedIn).
- **Pago claro desde arriba:** junto a `$40 USD` se indica que se acepta tarjeta en dólares o
  bolívares a la tasa del día.
- Sin promesas de resultados (bloque "Lo que no te prometo").

Acotación: `booking` vacío = la sección de mentorías no aparece y `hasMentoring` queda en `false`.

## Skills de diseño instaladas (`.claude/skills/`)

- `apple-design`: de Emil Kowalski (github.com/emilkowalski/skills, commit f1090be, licencia MIT).
  Movimiento fluido, transiciones, tipografía y reduced-motion en la web.
- `apple-design-hig`: de Dick Wu (github.com/dickwu/apple-design-skill, commit ff4ebdd). Revisión de
  diseño con las Human Interface Guidelines de Apple. El texto de las HIG es de Apple; se omitió
  su script `scripts/pull-hig.mjs` (solo sirve para volver a descargarlas).
- `escribir-como-edgar`: la voz de Edgar para cualquier texto (copia de la skill de su cuenta de
  Claude, nov. 2026). Si Edgar la cambia en su cuenta, volver a copiarla aquí.
- Son una referencia, no un mandato: **no sustituyen el concepto visual descrito arriba** ni las
  reglas de tono de este archivo. Cualquier propuesta que salga de ellas se consulta antes con Edgar.

## Accesibilidad (ya revisado; mantenerlo)

- Contraste de texto AA/AAA en claro y oscuro; borde del campo de correo `--field-border` ≥ 3:1.
- Foco visible (`:focus-visible`, color de acento) y enlace "Saltar al contenido".
- Página 404 propia (`src/pages/404.astro`), servida por Cloudflare gracias a
  `"not_found_handling": "404-page"` en `wrangler.jsonc`.
- Datos estructurados `Person` (JSON-LD) en `Base.astro` para buscadores.
- Los iconos son decorativos (`aria-hidden`); el texto de al lado da el significado.
- Imágenes de video con `alt=""` porque el título ya está dentro del enlace.
- En móvil (375 px) no debe haber scroll horizontal en la página.
