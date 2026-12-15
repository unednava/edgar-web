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

test('genera las 9 páginas esperadas y el sitemap', () => {
  const expected = [
    'index.html',
    '404.html',
    path.join('bio', 'index.html'),
    path.join('sobre-mi', 'index.html'),
    path.join('mentorias', 'index.html'),
    path.join('recursos', 'index.html'),
    path.join('recursos', 'antes-de-lanzar', 'index.html'),
    path.join('recursos', 'campanas-en-claro', 'index.html'),
    path.join('recursos', 'pideselo-a-la-ia', 'index.html'),
    'sitemap-index.xml',
  ];
  for (const rel of expected) {
    assert.ok(fs.existsSync(path.join(distDir, rel)), `Falta ${rel} en dist/`);
  }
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
  assert.ok(count >= 9, `Se esperaban al menos 9 bloques JSON-LD y hubo ${count}`);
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

test('recursos cargan Gumroad Overlay y mentorías incrustan el calendario', () => {
  const prodHtml = fs.readFileSync(path.join(distDir, 'recursos', 'campanas-en-claro', 'index.html'), 'utf8');
  assert.match(prodHtml, /https:\/\/gumroad\.com\/js\/gumroad\.js/);
  assert.match(prodHtml, /id="bs-panel"/);
  assert.match(prodHtml, /wa\.me\/584140277848/);

  const mentHtml = fs.readFileSync(path.join(distDir, 'mentorias', 'index.html'), 'utf8');
  assert.match(mentHtml, /calendar\.google\.com\/calendar\/appointments\/schedules\/.*\?gv=true/);
  assert.match(mentHtml, /wa\.me\/584140277848/);
});

// Página de enlaces para redes (/bio/): la abre quien llega desde Instagram, TikTok
// o LinkedIn, así que el orden de los enlaces y el logo son parte del diseño.
test('la página /bio/ lleva el logo, el orden de enlaces pedido, WhatsApp y las 4 redes', () => {
  const bioPath = path.join(distDir, 'bio', 'index.html');
  assert.ok(fs.existsSync(bioPath), 'Falta bio/index.html en dist/');
  const html = fs.readFileSync(bioPath, 'utf8');

  assert.match(html, /src="\/brand\/llama\.webp"/, 'La página /bio/ no muestra el logo de la llama');

  // Orden pedido: primero la web (destacada) y después Substack. Se mira solo la lista
  // de enlaces: en la cabecera hay otros datos (JSON-LD) que también nombran Substack.
  const listStart = html.indexOf('class="bio-links"');
  assert.ok(listStart > -1, 'La página /bio/ no tiene la lista de enlaces');
  const links = html.slice(listStart, html.indexOf('</ul>', listStart));
  const webAt = links.indexOf('href="/"');
  const substackAt = links.indexOf('edgarnavarro.substack.com');
  assert.ok(webAt > -1, 'La página /bio/ no enlaza a la web ("/")');
  assert.ok(substackAt > -1, 'La página /bio/ no enlaza a Substack');
  assert.ok(webAt < substackAt, 'En /bio/ la web debe ir antes que Substack');

  assert.match(html, /wa\.me\/584140277848/, 'La página /bio/ no tiene el enlace de WhatsApp');

  assert.match(html, /<h1[^>]*>Edhatsu<\/h1>/, 'La cabecera de /bio/ debe mostrar la marca Edhatsu sin tira amarilla');
  assert.ok(!html.includes('<span class="hl">Edhatsu</span>'), '/bio/ no debe llevar tira amarilla en la marca');

  for (const social of [
    'https://www.youtube.com/@esedgarnavarro',
    'https://www.linkedin.com/in/edgnavarros',
    'https://www.instagram.com/edhatsu/',
    'https://www.tiktok.com/@esedgarnavarro',
  ]) {
    assert.ok(html.includes(social), `Falta la red ${social} en /bio/`);
  }
});

test('la portada enlaza al canal de YouTube', () => {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  assert.match(html, /https:\/\/www\.youtube\.com\/@esedgarnavarro/);
});

test('la marca Edhatsu se ve en la portada y en los metadatos', () => {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  assert.match(html, /<span class="brand-name"[^>]*>Edhatsu<\/span>/, 'El encabezado no muestra el nombre Edhatsu');
  assert.match(html, /<title>Edhatsu · Growth marketing, explicado fácil<\/title>/, 'El título de la portada no usa Edhatsu');
  assert.match(html, /property="og:site_name" content="Edhatsu"/, 'og:site_name no usa Edhatsu');
  assert.match(html, /"name":"Edgar Navarro"/, 'El JSON-LD Person debe mantener el nombre personal Edgar Navarro');
  assert.match(html, /"alternateName":"Edhatsu"/, 'El JSON-LD Person debe incluir alternateName Edhatsu');
});

// Portada en 5 bloques (nov. 2026): el video protagonista abre la página y las secciones
// quedan en este orden. Se mira dentro de <main> porque el menú repite /recursos/ y /mentorias/.
test('la portada arranca con el video protagonista y respeta el orden de secciones', () => {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');

  assert.ok(html.includes('3JMs-EYPVlE'), 'La portada no muestra el video protagonista 3JMs-EYPVlE');
  assert.ok(
    html.includes('Marketing sin recetas mágicas: mi cuaderno de trabajo'),
    'La portada no muestra el título del video protagonista',
  );

  const mainStart = html.indexOf('<main');
  assert.ok(mainStart > -1, 'La portada no tiene <main>');
  const main = html.slice(mainStart, html.indexOf('</main>', mainStart));

  const order = [
    ['el video protagonista', main.indexOf('3JMs-EYPVlE')],
    ['la sección del blog (Substack)', main.indexOf('id="blog"')],
    ['la sección de recursos', main.indexOf('id="recursos"')],
    ['la sección de mentorías', main.indexOf('id="mentorias"')],
    ['la newsletter', main.indexOf('id="newsletter"')],
  ];

  for (const [name, at] of order) {
    assert.ok(at > -1, `Falta ${name} en la portada`);
  }
  for (let i = 1; i < order.length; i++) {
    assert.ok(order[i - 1][1] < order[i][1], `${order[i][0]} debe ir después de ${order[i - 1][0]}`);
  }
});

// Textos de la portada (nov. 2026): titular nuevo, tira amarilla en una sola palabra,
// una sola llamada principal y el botón «Ver el video» bajo el reproductor.
test('la portada usa el titular corto, la tira en «mágicas» y el botón «Ver el video»', () => {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const mainStart = html.indexOf('<main');
  assert.ok(mainStart > -1, 'La portada no tiene <main>');
  const main = html.slice(mainStart, html.indexOf('</main>', mainStart));

  assert.ok(main.includes('En marketing sobran las recetas'), 'Falta el titular corto en la portada');
  assert.match(main, /<span class="hl"[^>]*>mágicas<\/span>/, 'La tira amarilla no está en «mágicas»');
  assert.ok(
    main.includes('falta gente que te muestre lo que pasa cuando de verdad inviertes dinero'),
    'La entradilla no recoge la segunda parte del mensaje',
  );
  assert.ok(
    main.includes('Soy growth marketer'),
    'La entradilla no presenta a Edgar como growth marketer',
  );
  assert.ok(
    main.includes('Lo que funciona, lo que no y cuánto cuesta de verdad.'),
    'Falta la nota del video protagonista',
  );
  assert.ok(main.includes('data-play-video'), 'Falta el botón «Ver el video» del reproductor');
  assert.ok(main.includes('Ver el video'), 'El botón del reproductor no dice «Ver el video»');
  assert.ok(!main.includes('Sin humo'), 'La portada volvió a usar el eslogan «Sin humo»');
  assert.ok(!main.includes('Ver recursos'), 'El Hero volvió a tener el botón «Ver recursos»');
});

// La imagen para redes se genera desde scripts/og.html: si cambia el titular hay que rehacerla.
test('la imagen para redes es 1200×630 y su texto alternativo sigue el titular', () => {
  const png = fs.readFileSync(path.join(distDir, 'og.png'));
  assert.equal(png.readUInt32BE(16), 1200, 'og.png no mide 1200 de ancho');
  assert.equal(png.readUInt32BE(20), 630, 'og.png no mide 630 de alto');

  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const alt = /property="og:image:alt" content="([^"]*)"/.exec(html);
  assert.ok(alt, 'La portada no declara og:image:alt');
  assert.equal(
    alt[1],
    'Edhatsu · En marketing sobran las recetas mágicas.',
    'El texto alternativo de la imagen no usa la marca Edhatsu y el titular actual',
  );
});

// El rediseño quitó estas dos secciones de la portada, pero los componentes siguen en el repo.
test('la portada ya no tiene las secciones antiguas de temas ni la tarjeta de ejemplo', () => {
  const html = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  assert.ok(!html.includes('id="aprende"'), 'La portada todavía tiene la sección "aprende"');
  assert.ok(!html.includes('id="demo"'), 'La portada todavía tiene la tarjeta de ejemplo ("demo")');
});

test('la página /sobre-mi/ tiene un solo h1 con "Sobre mí", el recorrido y las marcas', () => {
  const aboutPath = path.join(distDir, 'sobre-mi', 'index.html');
  assert.ok(fs.existsSync(aboutPath), 'Falta sobre-mi/index.html en dist/');
  const html = fs.readFileSync(aboutPath, 'utf8');

  const headings = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());
  assert.equal(headings.length, 1, `Debe haber un solo <h1> en /sobre-mi/ y hubo ${headings.length}`);
  assert.match(headings[0], /Sobre mí/);

  assert.ok(html.includes('Conversion Moe'), 'Falta el recorrido (Conversion Moe) en /sobre-mi/');
  assert.ok(html.includes('/logos/4geeks.webp'), 'Faltan las marcas en /sobre-mi/');
});

// Regresión de los dos fallos que aparecieron en producción (nov. 2026):
// el botón de Gumroad sacaba de la web por `?wanted=true` y el extracto del blog mostraba
// entidades numéricas del RSS (`medici&#243;n`) en lugar del texto con acentos.
test('las fichas no piden ?wanted=true y el blog muestra los acentos decodificados', () => {
  for (const id of ['antes-de-lanzar', 'campanas-en-claro', 'pideselo-a-la-ia']) {
    const html = fs.readFileSync(path.join(distDir, 'recursos', id, 'index.html'), 'utf8');
    const gumroadLinks = [...html.matchAll(/href="(https:\/\/[^"]*gumroad[^"]*)"/g)].map((m) => m[1]);
    assert.ok(gumroadLinks.length > 0, `La ficha ${id} no tiene enlace a Gumroad`);
    for (const link of gumroadLinks) {
      assert.ok(
        !link.includes('wanted=true'),
        `La ficha ${id} lleva ?wanted=true (Gumroad saca al visitante de la web): ${link}`,
      );
    }
  }

  const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
  const start = indexHtml.indexOf('id="blog"');
  assert.ok(start > -1, 'No se encontró la sección del blog en la portada');
  const blogSection = indexHtml.slice(start, indexHtml.indexOf('</section>', start));
  // Atrapa tanto `&#243;` como `&amp;#243;` (el segundo es como sale una entidad sin decodificar).
  const leftover = blogSection.match(/&(?:amp;)?#\d+;|&#x[0-9a-f]+;/gi) ?? [];
  assert.deepEqual(leftover, [], `Entidades sin decodificar en el blog: ${leftover.join(', ')}`);
});
