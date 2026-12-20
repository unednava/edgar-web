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


test('Curso de Google Ads publicado con Clase 01, progreso y sin duplicar el Ep. 1 en Lab', () => {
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
  assert.match(curso, /data-lesson-stage/, 'Falta el visor de clase');
  assert.match(curso, /data-stage-toggle-done/, 'Falta el botón Marcar como vista');
  assert.match(curso, /data-course-progress-fill/, 'Falta la barra de progreso');
  const astroAssets = fs.readdirSync(path.join(distDir, '_astro')).filter((f) => f.endsWith('.js'));
  const courseScript = astroAssets.some((f) => fs.readFileSync(path.join(distDir, '_astro', f), 'utf8').includes('edhatsu_course_progress'));
  assert.ok(courseScript, 'El progreso debe guardarse en localStorage');
  assert.match(curso, /7721264353961430292/, 'La Clase 01 debe conservar el ID de TikTok para el reproductor');
  assert.match(curso, /NOTAS DE LA CLASE/, 'Faltan las notas de la clase');
  assert.ok(!curso.includes('<iframe'), 'La ficha del curso no debe precargar iframes');
});
