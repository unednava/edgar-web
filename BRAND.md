# Manual de Marca · Edhatsu Lab

Documento maestro vivo del sistema visual, técnico y de identidad de **Edhatsu Lab** (Edgar Navarro).
Existe también en versión interactiva en la ruta `/marca/` de la web (colores copiables en un clic, pruebas en Modo Día/Noche y descargas directas).

---

## 1. Esencia y posicionamiento

- **Marca del laboratorio:** `Edhatsu` / `Edhatsu Lab`.
- **Persona detrás:** `Edgar Navarro` (se mantiene en el saludo, `/sobre-mi/`, firma de artículos y contacto por WhatsApp).
- **Enfoque:** investigador práctico que prueba, documenta y comparte conocimiento sin limitarse únicamente a campañas de anuncios.
- **Frase principal aprobada:** *«Un cuaderno abierto de pruebas. Aquí comparto lo que funciona, lo que no y cuánto cuesta.»*
  - *Dónde vive en código:* `src/data/site.ts` (`description`, `labLine1`, `labLine2` y `about.lead`), etiquetas de modo en `src/pages/index.astro` (`CUADERNO DE PRUEBAS` / `CONSOLA DE PRUEBAS`) y plantilla social en `scripts/og.html` (`public/og.png`).

---

## 2. Sistema de colores (contraste AA/AAA verificado)

Edhatsu Lab funciona en **dos atmósferas reales** que comparten el mismo acento amarillo y la misma textura de retícula de puntos (`22 px`).

| Rol | Variable CSS | Modo Día (cuaderno) | Modo Noche (consola) | Dónde se usa |
|---|---|---|---|---|
| **Fondo base** | `--bg` | `#f4f4f0` | `#0e1013` | Lienzo general + retícula de puntos |
| **Superficie principal** | `--surface` | `#ffffff` | `#15181e` | Tarjetas, modales y barra flotante |
| **Superficie secundaria** | `--surface-2` | `#ecece6` | `#1e232c` | Chips, botones secundarios, paneles |
| **Texto principal** | `--ink` | `#141414` | `#f0f2f5` | Títulos y lectura principal |
| **Texto secundario** | `--ink-2` | `#3f4249` | `#c2c8d1` | Resúmenes y descripciones |
| **Texto tenue / metadatos** | `--muted` | `#595d66` | `#939ba8` | Fechas, etiquetas y pies |
| **Líneas y bordes** | `--line` | `#dcdcd5` | `#282e38` | Separadores y bordes de tarjetas |
| **Amarillo Edhatsu** | `--hl` | `#fcd812` | `#fcd812` | Tira de énfasis, etiqueta `LAB`, CTAs |
| **Azul consola** | `--console` | `#1a4b78` | `#7cc4ff` | Detalles técnicos y acento nocturno |
| **Estado: Funcionó** | `--ok` / `--ok-soft` | `#126b42` / `#e2f5ec` | `#5ee2a0` / `#122d22` | Experimentos exitosos |
| **Estado: Falló** | `--warn` / `--warn-soft` | `#a62b17` / `#fce8e4` | `#ff8e7a` / `#361915` | Errores o pruebas fallidas |
| **Estado: En curso** | `--wip` / `--wip-soft` | `#855600` / `#fff2c2` | `#fcd812` / `#332c10` | Experimentos activos |

### Colores prohibidos y recursos descartados
- Paleta vino / verde oliva / rosa (descartada).
- Degradados neón o fondos saturados que parezcan plantilla genérica de IA.
- **Franjas laterales de color (`border-left`) en tarjetas o cuadros:** descartadas por ser un patrón repetitivo de interfaces generadas con IA.

---

## 3. Tipografía y jerarquía

- **Tipografía principal (`--font`):** `Plus Jakarta Sans` (alojada localmente vía `@fontsource-variable/plus-jakarta-sans`, sin depender de Google Fonts).
  - Titulares: peso `800`, interlineado ajustado (`1.15`–`1.25`), sin punto final en títulos de sección.
  - Cuerpo de lectura: `17 px` (`1.0625rem`), interlineado `1.6`, frases cortas.
- **Tipografía técnica (`--font-mono`):** monoespaciada del sistema (`ui-monospace`, `Cascadia Mono`, `SFMono-Regular`, `Consolas`).
  - Se usa **solo** para códigos (`EXP-001`), fechas, etiquetas de formato, contadores y kickers en mayúsculas. Nunca para párrafos largos.

---

## 4. Logotipo, símbolos y activos (`public/brand/`)

| Archivo | Formato | Cuándo usarlo |
|---|---|---|
| `public/brand/llama.webp` | WebP | Isotipo (avatar, encabezado, `/bio/`, favicon). *Pendiente de vectorizar en SVG si se necesita impresión en gran formato.* |
| `public/brand/edhatsu-lab-light.svg` | SVG | Firma horizontal `Edhatsu LAB` sobre fondos claros (`#f4f4f0` o `#ffffff`). |
| `public/brand/edhatsu-lab-dark.svg` | SVG | Firma horizontal `Edhatsu LAB` sobre fondos oscuros (`#0e1013` o `#15181e`). |
| `public/brand/edhatsu-lab-mono-black.svg` | SVG | Documentos a 1 tinta negra, sellos o impresión en blanco y negro. |
| `public/brand/edhatsu-lab-mono-white.svg` | SVG | Marca de agua discreta sobre video o fotografía oscura. |

### Reglas de uso del logo
- **Área de respiro:** dejar al menos el alto de la etiqueta `LAB` libre alrededor de la firma.
- **Tamaño mínimo:** no bajar la firma horizontal de `110 px` de ancho en pantalla (en espacios más pequeños usar solo la llama).
- **No hacer:** cambiar el amarillo `#fcd812` de la pastilla `LAB`, estirar proporciones ni poner la versión clara sobre fondo amarillo.

---

## 5. Texturas, collage y fotografía

- **Retícula de puntos:** fondo base con puntos de `1 px` cada `22 px` (`rgba(20, 20, 20, 0.12)` en día; `rgba(240, 242, 245, 0.11)` en noche).
- **Collage (`public/collage/`):** solo como acento editorial puntual (ej. `/sobre-mi/` y `404`), nunca tapando texto ni saturando la portada.
- **Prohibido:** ilustraciones chibi de Edgar, variantes con Bulbasaur y el emblema de la Cruz Roja (marca protegida).
- **Capturas de datos y campañas:**
  - Enmarcar siempre con borde limpio (`1 px solid #dcdcd5` o `#282e38`) y esquinas redondeadas (`12 px`).
  - Ocultar o difuminar nombres de clientes, correos, IDs de cuentas y datos confidenciales antes de publicar.
  - Resaltar el dato clave con un recuadro o subrayado amarillo `#fcd812` (máximo 1 o 2 focos por captura).

---

## 6. Guía rápida de portadas y miniaturas

Para que un video, ensayo o mazo se reconozca en 1 segundo:

| Formato | Proporción | Fondo | Estructura |
|---|---|---|---|
| **YouTube / Substack / OG** | `16:9` (`1280×720` o `1200×630`) | Papel `#f4f4f0` o consola `#0e1013` + puntos | Kicker mono arriba (`EDHATSU LAB`), titular grande (máx. 6 palabras) con **1 sola palabra** en tira amarilla `#fcd812` + recorte o captura limpia. |
| **Reels / TikTok / Shorts** | `9:16` (`1080×1920`) | Video real + zona segura central | Etiqueta superior en mono (`EXP` / tema), subtítulos limpios en `Plus Jakarta Sans` con alto contraste (blanco/negro + énfasis `#fcd812`), sin saturar el tercio inferior. |
| **Mazos (Gumroad)** | `16:9` (`1005×565`) | Papel `#f4f4f0` + puntos | Carta protagonista inclinada sutilmente, título claro y badge de cantidad de cartas. |

---

## 7. Nombres, canales y criterio de uso

- **Web y marca principal:** `Edhatsu Lab` (`https://web.edgar14np.workers.dev/`, futuro dominio propio).
- **Instagram:** `@edhatsu` (marca).
- **YouTube y TikTok:** `@esedgarnavarro` (persona + laboratorio).
- **Substack:** `edgarnavarro.substack.com` (ensayos sin calendario fijo).
- **Gumroad:** `soyedgarnavarro.gumroad.com` (mazos gratis / `$0+`).
- **LinkedIn:** `edgnavarros` (perfil profesional).

---

## 8. Regla de voz y tono (resumen técnico)

La guía completa vive en `.claude/skills/escribir-como-edgar`:
- Español neutro, tranquilo, honesto y de artesano.
- Sin humo, sin promesas mágicas, sin eslóganes vacíos («Sin humo», «A tu ritmo») ni urgencia falsa.
- Evitar jerga técnica en textos para público general (no usar *CPA*, *LLM* ni *paid media* sin traducirlo a lenguaje cotidiano).
- En Substack: **nunca prometer frecuencia semanal**; solo «sin calendario fijo, cuando hay algo que vale la pena».
