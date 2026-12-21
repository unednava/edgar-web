import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const htmlFiles = walkHtml(distDir);

function readHtml(rel) {
  return fs.readFileSync(path.join(distDir, rel), 'utf8');
}

test('genera las 22 páginas esperadas, el sitemap, el índice de búsqueda y la redirección de mentorías', () => {
  const expected = [
    'index.html',
    '404.html',
    path.join('cursos', 'index.html'),
    path.join('cursos', 'curso-google-ads', 'index.html'),
    path.join('lab', 'index.html'),
    path.join('lab', 'velocidad-landing-vs-anuncio', 'index.html'),
    path.join('videos', 'index.html'),
    path.join('videos', 'apps-con-ia-diamantes-google-play', 'index.html'),
    path.join('videos', 'marketing-sin-recetas-magicas', 'index.html'),
    path.join('videos', 'google-buscador-ia-ai-mode', 'index.html'),
    path.join('videos', 'ctr-alto-no-significa-ventas', 'index.html'),
    path.join('videos', 'mcp-enchufe-estandar-ia', 'index.html'),
    path.join('videos', 'gastas-mas-en-anuncios-growth', 'index.html'),
    path.join('bitacora', 'index.html'),
    path.join('bitacora', 'dejar-de-buscar-app-de-notas', 'index.html'),
    path.join('recursos', 'index.html'),
    path.join('recursos', 'antes-de-lanzar', 'index.html'),
    path.join('recursos', 'campanas-en-claro', 'index.html'),
    path.join('recursos', 'pideselo-a-la-ia', 'index.html'),
    path.join('sobre-mi', 'index.html'),
    path.join('bio', 'index.html'),
    path.join('marca', 'index.html'),
    'sitemap-index.xml',
    'search-index.json',
  ];
  for (const rel of expected) {
    assert.ok(fs.existsSync(path.join(distDir, rel)), `Falta ${rel} en dist/`);
  }
  assert.equal(htmlFiles.length, 22, `Se esperaban 22 páginas HTML y se generaron ${htmlFiles.length}`);

  assert.ok(
    !fs.existsSync(path.join(distDir, 'mentorias', 'index.html')),
    'La página /mentorias/ debe estar retirada: no debe existir mentorias/index.html',
  );

  const redirectsPath = path.join(distDir, '_redirects');
  assert.ok(fs.existsSync(redirectsPath), 'Falta dist/_redirects para redirigir /mentorias');
  const redirects = fs.readFileSync(redirectsPath, 'utf8');
  assert.match(redirects, /^\/mentorias\s+\/\s+301\s*$/m, 'Falta la redirección 301 de /mentorias');
  assert.match(redirects, /^\/mentorias\/\s+\/\s+301\s*$/m, 'Falta la redirección 301 de /mentorias/');

  const search = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.json'), 'utf8'));
  assert.ok(Array.isArray(search), 'search-index.json debe ser una lista JSON');
  assert.ok(search.length >= 5, `Se esperaban al menos 5 fichas en search-index.json y hubo ${search.length}`);
  for (const item of search) {
    assert.ok(item.id && item.kind && item.title && item.href, 'Cada ficha del índice debe tener id, kind, title y href');
    if (!item.external) {
      const target = item.href.replace(/^\//, '');
      const asFile = path.join(distDir, target);
      const asIndex = path.join(distDir, target, 'index.html');
      assert.ok(
        fs.existsSync(asFile) || fs.existsSync(asIndex),
        `La ficha ${item.id} apunta a una ruta interna inexistente: ${item.href}`,
      );
    }
  }
  const ids = search.map((item) => item.id);
  for (const id of [
    'lab-velocidad-landing-vs-anuncio',
    'bitacora-dejar-de-buscar-app-de-notas',
    'video-marketing-sin-recetas-magicas',
    'mazo-antes-de-lanzar',
    'mazo-campanas-en-claro',
    'mazo-pideselo-a-la-ia',
  ]) {
    assert.ok(ids.includes(id), `Falta la ficha ${id} en search-index.json`);
  }
  assert.ok(
    search.every((item) => !item.title.includes('Plantilla interna')),
    'Los borradores internos no deben aparecer en search-index.json',
  );
});

test('todas las imágenes locales referenciadas existen en dist/', () => {
  const missing = [];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
    for (const match of html.matchAll(/<img[^>]+src="(\/[^"]+)"/g)) {
      const assetPath = path.join(distDir, match[1].replace(/^\//, ''));
      if (!fs.existsSync(assetPath)) missing.push(`${path.relative(distDir, file)} -> ${match[1]}`);
    }
  }
  assert.deepEqual(missing, [], `Imágenes faltantes: ${missing.join(', ')}`);
});

test('todos los bloques JSON-LD son JSON válido', () => {
  let count = 0;
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    for (const match of html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      count++;
      const parsed = JSON.parse(match[1]);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        assert.ok(item['@context'], `Falta @context en ${path.relative(distDir, file)}`);
        assert.ok(item['@type'], `Falta @type en ${path.relative(distDir, file)}`);
      }
    }
  }
  assert.ok(count >= 12, `Se esperaban al menos 12 bloques JSON-LD y hubo ${count}`);
});

test('todos los enlaces internos resuelven a una página o archivo en dist/', () => {
  const broken = [];
  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    for (const match of html.matchAll(/<a[^>]+href="(\/[^"#?]*)"/g)) {
      const target = match[1];
      if (target === '/') continue;
      const rel = target.replace(/^\//, '');
      const asFile = path.join(distDir, rel);
      const asIndex = path.join(distDir, rel, 'index.html');
      if (!fs.existsSync(asFile) && !fs.existsSync(asIndex)) {
        broken.push(`${path.relative(distDir, file)} -> ${target}`);
      }
    }
  }
  assert.deepEqual(broken, [], `Enlaces internos rotos: ${broken.join(', ')}`);
});

test('la portada muestra el buscador, filtros de formato, etiqueta EDHATSU LAB y Substack sin promesa semanal', () => {
  const html = readHtml('index.html');

  assert.match(html, /data-search-input/, 'La portada no tiene el buscador instantáneo');
  for (const pillar of ['todo', 'cursos', 'recursos', 'lab', 'bitacora']) {
    assert.match(html, new RegExp(`data-kind-btn="${pillar}"`), `Falta el filtro de pilar ${pillar} en la portada`);
  }
  assert.ok(html.includes('Cuadrícula'), 'Falta el botón de vista Cuadrícula');
  assert.ok(html.includes('Lista'), 'Falta el botón de vista Lista');
  assert.match(html, /data-card-grid[^>]*data-view="grid"/, 'La vista inicial por defecto debe ser Cuadrícula');
  assert.ok(html.includes('EDHATSU LAB'), 'La portada no muestra la etiqueta EDHATSU LAB');
  assert.match(html, /Substack/i, 'La portada no incluye el bloque de Substack');
  assert.match(html, /sin calendario fijo/i, 'El bloque de Substack debe dejar claro que no hay calendario fijo');
  assert.ok(
    !html.toLowerCase().includes('una vez por semana'),
    'La portada todavía promete envíos «una vez por semana» de Substack',
  );
  assert.ok(!html.includes('/mentorias'), 'La portada no debe enlazar a /mentorias/');
});

test('las fichas de mazos muestran $0+ o Gratis, botón «Copiar para IA» y Gumroad sin ?wanted=true', () => {
  const expectedPrice = {
    'antes-de-lanzar': 'Gratis',
    'campanas-en-claro': '$0+',
    'pideselo-a-la-ia': '$0+',
  };
  for (const [id, priceLabel] of Object.entries(expectedPrice)) {
    const html = readHtml(path.join('recursos', id, 'index.html'));
    assert.ok(html.includes(priceLabel), `La ficha ${id} no muestra el precio ${priceLabel}`);
    assert.match(html, /\$0\+|Gratis/, `La ficha ${id} no muestra $0+ ni Gratis`);
    assert.ok(html.includes('data-copy-ai'), `La ficha ${id} no tiene el botón data-copy-ai`);
    assert.ok(html.includes('Copiar para IA'), `La ficha ${id} no muestra el botón «Copiar para IA»`);
    assert.match(html, /gumroad\.com\/js\/gumroad\.js/, `La ficha ${id} no carga Gumroad Overlay`);

    const gumroadLinks = [...html.matchAll(/href="(https:\/\/[^"]*gumroad[^"]*)"/g)].map((m) => m[1]);
    assert.ok(gumroadLinks.length > 0, `La ficha ${id} no tiene enlace a Gumroad`);
    for (const link of gumroadLinks) {
      assert.ok(
        !link.includes('wanted=true'),
        `La ficha ${id} lleva ?wanted=true (Gumroad saca al visitante de la web): ${link}`,
      );
    }
  }
});

test('la página /bio/ lleva el logo, Edhatsu Lab, WhatsApp, las redes y ningún enlace a Mentorías', () => {
  const html = readHtml(path.join('bio', 'index.html'));

  assert.match(html, /src="\/brand\/llama\.webp"/, 'La página /bio/ no muestra el logo de la llama');
  assert.match(html, /<h1[^>]*>Edhatsu Lab<\/h1>/, 'La cabecera de /bio/ debe mostrar Edhatsu Lab');
  assert.ok(!html.includes('/mentorias'), 'La página /bio/ no debe enlazar a /mentorias/');

  const listedLinks = html.slice(html.indexOf('class="bio-links"'), html.indexOf('</ul>', html.indexOf('class="bio-links"')));
  const webAt = listedLinks.indexOf('href="/"');
  const substackAt = listedLinks.indexOf('edgarnavarro.substack.com');
  assert.ok(webAt > -1, 'La página /bio/ no enlaza a la web ("/")');
  assert.ok(substackAt > -1, 'La página /bio/ no enlaza a Substack');
  assert.ok(webAt < substackAt, 'En /bio/ la web debe ir antes que Substack');

  assert.match(html, /wa\.me\/584140277848/, 'La página /bio/ no tiene el enlace de WhatsApp');

  for (const social of [
    'https://www.youtube.com/@esedgarnavarro',
    'https://www.linkedin.com/in/edgnavarros',
    'https://www.instagram.com/edhatsu/',
    'https://www.tiktok.com/@esedgarnavarro',
  ]) {
    assert.ok(html.includes(social), `Falta la red ${social} en /bio/`);
  }
});

test('el archivo, el directorio de videos y la bitácora se generan con su contenido', () => {
  const lab = readHtml(path.join('lab', 'index.html'));
  assert.match(lab, /data-search-input/, 'El archivo /lab/ no tiene el buscador');

  const videos = readHtml(path.join('videos', 'index.html'));
  assert.ok(
    videos.includes('Marketing sin recetas mágicas: mi cuaderno de trabajo'),
    'El directorio de videos no muestra el video de YouTube',
  );

  const video = readHtml(path.join('videos', 'marketing-sin-recetas-magicas', 'index.html'));
  assert.ok(video.includes('3JMs-EYPVlE'), 'La ficha del video no incluye el reproductor de YouTube');
  assert.ok(video.includes('data-copy-ai'), 'La ficha del video no tiene el botón «Copiar para IA»');

  const bitacora = readHtml(path.join('bitacora', 'index.html'));
  assert.match(bitacora, /fuera de turno/i, 'La bitácora no muestra su sección «Fuera de turno»');
  assert.ok(!bitacora.includes('Plantilla interna'), 'La bitácora no debe mostrar borradores internos');

  const home = readHtml('index.html');
  assert.ok(!home.includes('Plantilla interna'), 'La portada no debe mostrar borradores internos');
});

// La imagen para redes se genera desde scripts/og.html: si cambia el diseño hay que rehacerla.
test('la imagen para redes es 1200×630 y su texto alternativo es el de Edhatsu Lab', () => {
  const png = fs.readFileSync(path.join(distDir, 'og.png'));
  assert.equal(png.readUInt32BE(16), 1200, 'og.png no mide 1200 de ancho');
  assert.equal(png.readUInt32BE(20), 630, 'og.png no mide 630 de alto');

  const html = readHtml('index.html');
  const alt = /property="og:image:alt" content="([^"]*)"/.exec(html);
  assert.ok(alt, 'La portada no declara og:image:alt');
  assert.equal(
    alt[1],
    'Edhatsu Lab · Campañas, datos y automatizaciones con números reales.',
    'El texto alternativo de la imagen no corresponde a Edhatsu Lab',
  );
  assert.match(html, /property="og:site_name" content="Edhatsu Lab"/, 'og:site_name no usa Edhatsu Lab');
});

test('la página /sobre-mi/ tiene un solo h1 con "Sobre mí", el recorrido y las marcas', () => {
  const html = readHtml(path.join('sobre-mi', 'index.html'));

  const headings = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  assert.equal(headings.length, 1, `Debe haber un solo <h1> en /sobre-mi/ y hubo ${headings.length}`);
  assert.match(headings[0], /Sobre mí/);

  assert.ok(html.includes('Conversion Moe'), 'Falta el recorrido (Conversion Moe) en /sobre-mi/');
  assert.ok(html.includes('/logos/4geeks.webp'), 'Faltan las marcas en /sobre-mi/');
});

test('Fase 2: dock flotante (audio + Chat del Lab), cartas volteables, prompt editable y videos de redes', () => {
  const home = readHtml('index.html');
  assert.ok(home.includes('id="lab-dock"'), 'Falta el dock flotante en la portada');
  assert.ok(home.includes('id="audio-panel"'), 'Falta el panel de lector de audio');
  assert.ok(home.includes('id="chat-sheet"'), 'Falta el panel del Chat del Lab');

  const bio = readHtml(path.join('bio', 'index.html'));
  assert.ok(!bio.includes('id="lab-dock"'), 'El dock flotante no debe aparecer en /bio/');

  for (const id of ['antes-de-lanzar', 'campanas-en-claro', 'pideselo-a-la-ia']) {
    const html = readHtml(path.join('recursos', id, 'index.html'));
    assert.ok(html.includes('data-flip-card'), `Faltan las cartas volteables en /recursos/${id}/`);
  }

  const iaDeck = readHtml(path.join('recursos', 'pideselo-a-la-ia', 'index.html'));
  assert.ok(iaDeck.includes('data-prompt-playground'), 'Falta el prompt editable en /recursos/pideselo-a-la-ia/');

  const mcpVideo = readHtml(path.join('videos', 'mcp-enchufe-estandar-ia', 'index.html'));
  assert.ok(mcpVideo.includes('instagram.com/edhatsu/reel/DgTV28tNP1W'), 'Falta el enlace de Reels en la ficha MCP');
  assert.ok(mcpVideo.includes('tiktok.com/@esedgarnavarro/video/7713354506892889351'), 'Falta el enlace de TikTok en la ficha MCP');

  // Arquitectura modal-first (con backdrop propio para mantener la barra inferior interactiva)
  assert.ok(home.includes('id="lab-modal"'), 'Falta el modal <dialog id="lab-modal"> en la portada');
  assert.ok(home.includes('id="lab-modal-backdrop"'), 'Falta el backdrop #lab-modal-backdrop para cierre externo');
  assert.ok(home.includes('id="lab-modal-data"'), 'Faltan los datos del catálogo para el modal');
  assert.ok(home.includes('data-modal-id="mazo-antes-de-lanzar"'), 'Las tarjetas de mazo deben abrir el modal');
  assert.ok(home.includes('data-open-about'), 'Sobre mí debe abrirse en modal');
  assert.ok(home.includes('data-ask-ai-btn'), 'Falta el botón Preguntar IA en el buscador');
  assert.ok(!bio.includes('id="lab-modal"'), 'El modal no debe cargarse en /bio/');
  assert.ok(home.includes('"tiktokId":"7719350105681267988"'), 'Falta tiktokId en lab-modal-data para el reproductor vertical');
  assert.ok(home.includes('"relatedItem":{"id":"mazo-campanas-en-claro"'), 'Falta el mazo relacionado en los videos dentro de lab-modal-data');
  assert.ok(home.includes('"totalCards":54'), 'Falta totalCards en lab-modal-data para aclarar cuántas cartas trae cada mazo');
  assert.ok(!home.includes('<iframe'), 'No debe haber iframes precargados en la portada antes del clic');
  assert.ok(
    home.includes('static.cloudflareinsights.com/beacon.min.js'),
    'Falta el script de Cloudflare Web Analytics en la compilación de producción',
  );

  const headers = fs.readFileSync(path.join(distDir, '_headers'), 'utf8');
  assert.match(headers, /Content-Security-Policy:/, 'Falta Content-Security-Policy en dist/_headers');
  assert.ok(headers.includes('https://www.tiktok.com'), 'La CSP debe permitir el reproductor de TikTok');
  assert.ok(headers.includes('https://www.youtube-nocookie.com'), 'La CSP debe permitir YouTube nocookie');
  assert.ok(headers.includes('https://gumroad.com'), 'La CSP debe permitir Gumroad');

  const marca = readHtml(path.join('marca', 'index.html'));
  assert.match(marca, /name="robots" content="noindex"/, 'La guía interna /marca/ debe llevar noindex');
  assert.ok(marca.includes('/brand/edhatsu-lab-light.svg'), 'Falta la firma SVG clara en /marca/');
  assert.ok(marca.includes('/brand/edhatsu-lab-dark.svg'), 'Falta la firma SVG oscura en /marca/');
});


function extractCatalogCards(html) {
  const parts = html.split('<article').slice(1);
  return parts.map((chunk) => chunk.split('</article>')[0]);
}

test('Portada sin corte: todas las fichas publicadas visibles y sin "Ver archivo completo →"', () => {
  const home = readHtml('index.html');
  const search = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.json'), 'utf8'));
  const cards = extractCatalogCards(home);

  assert.ok(!home.includes('Ver archivo completo'), 'La portada no debe mostrar el enlace Ver archivo completo →');
  assert.ok(!home.includes('archive-link'), 'No debe quedar el enlace de archivo junto al selector Cuadrícula / Lista');
  assert.equal(cards.length, search.length, `La portada debe mostrar todas las fichas publicadas (${search.length})`);
  assert.ok(cards.length >= 13, 'La portada debe mostrar todas las fichas publicadas sin cortar en 12');
  assert.ok(!/\b12 de \d+/.test(home), 'El contador de la portada no debe cortar en 12 de N');
  for (const card of cards) {
    assert.ok(!/\shidden(\s|>|=)/.test(card.slice(0, card.indexOf('>') + 1)), 'Ninguna ficha publicada debe iniciar oculta en la portada');
  }
});

test('Tarjetas con regla de cero repetición: una sola etiqueta, título protagonista y sin tags redundantes', () => {
  const home = readHtml('index.html');
  const cards = extractCatalogCards(home);

  for (const card of cards) {
    const labelMatches = card.match(/class="cover-label/g) || [];
    assert.equal(labelMatches.length, 1, 'Cada tarjeta debe tener exactamente 1 etiqueta discreta arriba a la izquierda');
    assert.ok(!card.includes('meta-top'), 'La tarjeta no debe repetir categoría/precio debajo de la carátula');
    assert.ok(!card.includes('VIDEO VERTICAL'), 'No debe quedar la etiqueta repetida VIDEO VERTICAL');
    assert.ok(!card.includes('Ver aquí · Reel'), 'No debe quedar la promesa repetida Ver aquí · Reel / TikTok');
    assert.ok(!card.includes('REELS · TIKTOK'), 'No debe quedar REELS · TIKTOK duplicado');
    assert.ok(!card.includes('>_ Bitácora'), 'No debe quedar >_ Bitácora duplicado');
    assert.ok(!card.includes('#Notas'), 'No debe mostrarse el hashtag redundante #Notas en Bitácora');
    assert.ok(!card.includes('#Curso'), 'No debe mostrarse el hashtag redundante #Curso en Cursos');
  }

  const titleCards = cards.filter((c) => c.includes('title-on-cover'));
  assert.ok(titleCards.length >= 7, 'Bitácora, Reels sin foto, Experimentos y Substack deben llevar título en la carátula');
  for (const card of titleCards) {
    assert.match(card, /class="cover-title-big"[^>]*>[^<]+/, 'Las fichas sin portada propia deben mostrar el título grande en la carátula');
  }
  const bitacora = titleCards.find((c) => c.includes('kind-bitacora'));
  assert.ok(bitacora && bitacora.includes('cover-title-big'), 'La Bitácora debe llevar el título en la carátula');
  assert.ok(bitacora.includes('cover-label') && bitacora.includes('>Bitácora<'), 'La Bitácora debe tener solo la etiqueta Bitácora arriba');

  const courseCard = cards.find((c) => c.includes('data-card-id="curso-curso-google-ads"'));
  assert.ok(courseCard, 'Falta la tarjeta del curso en portada');
  assert.ok(courseCard.includes('Curso · 1 clase'), 'La tarjeta Curso debe llevar la etiqueta Curso · 1 clase');
  assert.ok(!courseCard.includes('Curso · 1 clase') || !courseCard.includes('#Curso'), 'La tarjeta Curso no debe repetir #Curso');

  const mazoGratis = cards.find((c) => c.includes('data-card-id="mazo-antes-de-lanzar"'));
  assert.ok(mazoGratis && mazoGratis.includes('Mazo · Gratis'), 'La tarjeta de mazo gratis debe decir Mazo · Gratis');
  assert.ok(!mazoGratis.includes('Gratis gratis'), 'La tarjeta no debe repetir Gratis gratis');
});

test('Curso de Google Ads en formato horizontal, sin duplicar el Ep. 1 en Lab', () => {
  const home = readHtml('index.html');
  const lab = readHtml(path.join('lab', 'index.html'));
  const videos = readHtml(path.join('videos', 'index.html'));
  const curso = readHtml(path.join('cursos', 'curso-google-ads', 'index.html'));
  const busqueda = JSON.parse(fs.readFileSync(path.join(distDir, 'search-index.json'), 'utf8'));

  assert.ok(!home.includes('data-card-id="video-google-ads-ep1-como-funciona"'), 'El Ep. 1 no debe duplicarse como video suelto en la portada');
  assert.ok(!lab.includes('data-card-id="video-google-ads-ep1-como-funciona"'), 'El Ep. 1 no debe duplicarse como video suelto en /lab/');
  assert.ok(!videos.includes('data-card-id="video-google-ads-ep1-como-funciona"'), 'El Ep. 1 no debe listarse como video suelto en /videos/');
  assert.ok(!videos.includes('"id":"video-google-ads-ep1-como-funciona"'), 'El Ep. 1 no debe estar en el modal de /videos/ como video suelto');
  assert.ok(!busqueda.some((i) => i.id === 'video-google-ads-ep1-como-funciona'), 'El Ep. 1 no debe estar en search-index como video suelto');
  assert.ok(!fs.existsSync(path.join(distDir, 'videos', 'google-ads-ep1-como-funciona')), 'No debe generarse la ficha suelta del Ep. 1');

  const courseCards = home.match(/data-card-id="curso-curso-google-ads"/g) || [];
  assert.equal(courseCards.length, 1, 'El curso debe aparecer como una sola tarjeta en la portada');
  assert.ok(home.includes('/cursos/curso-google-ads/'), 'La portada debe enlazar al curso publicado');

  assert.match(curso, /Curso de Google Ads desde cero/, 'Falta el título del curso');
  assert.match(curso, /data-course-start/, 'Falta el botón Empezar clase 01');
  assert.match(curso, /Empezar clase 01/, 'El botón inicial debe decir Empezar clase 01');
  assert.match(curso, /data-lesson-stage/, 'Falta el escenario de la pista activa');
  assert.match(curso, /data-stage-toggle-done/, 'Falta el botón de completado');
  assert.match(curso, /data-course-progress-fill/, 'Falta la barra de progreso');

  // Formato horizontal tipo álbum / audiolibro
  assert.match(curso, /data-track-prev[^>]*>← Anterior</, 'Falta el control ← Anterior');
  assert.match(curso, /data-track-next[^>]*>Siguiente →</, 'Falta el control Siguiente →');
  assert.match(curso, /data-track-counter[^>]*>Pista 01 \/ 04</, 'Falta el contador Pista 01 / 04');
  assert.match(curso, /data-track-strip/, 'Falta la tira horizontal deslizable de pistas');
  assert.equal((curso.match(/data-select-lesson="\d+"/g) || []).length, 4, 'La tira debe mostrar las 4 pistas (01 a 04)');
  assert.ok(!curso.includes('pill-kind'), 'La cabecera compacta no debe repetir la etiqueta CURSO');
  assert.ok(!curso.includes('EDHATSU LAB · CURSO'), 'La portada del curso no debe repetir CURSO en el arte');
  assert.match(curso, /NOTAS DE LA PISTA/, 'Faltan las notas de la pista');
  assert.ok(!curso.includes('Vista ✓'), 'El botón de completado no debe duplicar el check');

  // Video Clase 01: bloque honesto sin iframe roto, con TikTok y Reels agrupados
  assert.ok(!curso.includes('<iframe'), 'La ficha del curso no debe precargar iframes');
  assert.ok(!curso.includes('tiktok.com/player/v1/'), 'No debe usarse el reproductor de TikTok que devuelve Video currently unavailable');
  assert.ok(curso.includes('https://www.tiktok.com/@esedgarnavarro/video/7721264353961430292'), 'Falta el enlace de TikTok de la Clase 01');
  assert.ok(curso.includes('https://www.instagram.com/edhatsu/reel/DhKOnL2tQ9i/'), 'Falta el enlace de Instagram Reels de la Clase 01');
  const scriptFiles = fs.readdirSync(path.join(distDir, '_astro')).filter((f) => f.endsWith('.js'));
  const courseScripts = scriptFiles.map((f) => fs.readFileSync(path.join(distDir, '_astro', f), 'utf8'));
  const courseJs = courseScripts.find((js) => js.includes('edhatsu_course_progress')) || '';
  assert.ok(courseJs, 'El progreso debe guardarse en localStorage');
  assert.ok(courseJs.includes('course-external-box'), 'La Clase 01 debe mostrar un bloque honesto de video externo');
  assert.ok(courseJs.includes('Abrir en TikTok') || courseJs.includes('Abrir en '), 'El bloque debe incluir el botón para TikTok');
  assert.ok(courseJs.includes('Instagram Reels ↗'), 'El bloque debe agrupar el botón de Instagram Reels junto a TikTok');
  assert.ok(courseJs.includes('ArrowLeft') && courseJs.includes('ArrowRight'), 'La navegación debe responder a las flechas ← y →');
  assert.ok(courseJs.includes('`Vista`') && courseJs.includes('Marcar como vista'), 'El botón de completado debe mostrar solo Vista sin doble check');
  assert.ok(!courseJs.includes('Vista ✓'), 'El script no debe generar el doble check Vista ✓');
});

test('Recursos: portada de Antes de lanzar, Gratis único y textos honestos en Campañas en claro', () => {
  const recursos = readHtml(path.join('recursos', 'index.html'));
  const antes = readHtml(path.join('recursos', 'antes-de-lanzar', 'index.html'));
  const campanas = readHtml(path.join('recursos', 'campanas-en-claro', 'index.html'));

  assert.ok(recursos.includes('/recursos/antes-de-lanzar.webp'), 'La portada de Antes de lanzar debe estar referenciada en /recursos/');
  assert.ok(/<img[^>]+src="\/recursos\/antes-de-lanzar\.webp"[^>]+loading="eager"/.test(recursos), 'La portada de Antes de lanzar no debe cargarse en diferido');
  assert.ok(!recursos.includes('Gratis gratis'), 'La tarjeta de Antes de lanzar no debe decir Gratis gratis');
  assert.ok(!/<span[^>]*class="currency"[^>]*>gratis</i.test(recursos), 'No debe imprimirse la palabra gratis junto a Gratis');

  assert.ok(!campanas.includes('Se abre aquí mismo'), 'Campañas en claro no debe prometer abrir el modal aquí mismo');
  assert.match(campanas, /Se abre en Gumroad en una pestaña nueva/, 'El aviso debe ser honesto sobre que abre en Gumroad en otra pestaña');
  assert.match(campanas, /Descargar \(\$0\+\) ↗/, 'El botón de descarga debe indicar que abre fuera');
  assert.match(campanas, /target="_blank"[^>]*rel="noopener noreferrer"[^>]*>\s*Descargar \(\$0\+\)/, 'La descarga de Gumroad debe abrir en pestaña nueva');
  assert.ok(campanas.includes('Aportar en bolívares ↗'), 'Falta el botón Aportar en bolívares ↗');
  // El CSS debe impedir que la flecha ↗ salte de línea.
  const cssFiles = fs.readdirSync(path.join(distDir, '_astro')).filter((f) => f.endsWith('.css'));
  const cssAll = cssFiles.map((f) => fs.readFileSync(path.join(distDir, '_astro', f), 'utf8')).join('\n');
  assert.match(cssAll, /\.actions\[[^\]]*\]\s*\.btn\[[^\]]*\]\{[^}]*white-space:\s*nowrap/, 'Los botones de BuyBox deben usar white-space: nowrap');
  assert.ok(!antes.includes('Gratis gratis'), 'La ficha Antes de lanzar no debe decir Gratis gratis');
});
