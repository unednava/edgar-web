import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const distDir = path.resolve('dist');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function findBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/usr/bin/google-chrome',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = new URL(req.url || '/', 'http://127.0.0.1').pathname;
      const safePath = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(distDir, safePath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function launchChrome(browserPath) {
  return new Promise((resolve, reject) => {
    const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'edhatsu-cdp-'));
    const proc = spawn(
      browserPath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-extensions',
        '--no-first-run',
        '--no-default-browser-check',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );

    let stderr = '';
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error(`Timeout esperando DevTools de Chrome. stderr: ${stderr}`));
    }, 15000);

    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:(\d+)\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve({ proc, port: Number(match[2]), userDataDir });
      }
    });

    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome cerró antes de abrir DevTools (code ${code}). ${stderr}`));
    });
  });
}

class CDPClient {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression, userGesture = false) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
      userGesture,
    });
    if (res.exceptionDetails) {
      throw new Error(
        res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Error en evaluación JS',
      );
    }
    return res.result?.value;
  }

  async goto(url) {
    await this.send('Page.navigate', { url });
    for (let i = 0; i < 60; i++) {
      const ready = await this.eval('document.readyState');
      if (ready === 'complete') break;
      await new Promise((r) => setTimeout(r, 50));
    }
    await new Promise((r) => setTimeout(r, 120));
  }

  async pressEscape() {
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key: 'Escape',
      code: 'Escape',
      windowsVirtualKeyCode: 27,
    });
    await this.send('Input.dispatchKeyEvent', {
      type: 'keyUp',
      key: 'Escape',
      code: 'Escape',
      windowsVirtualKeyCode: 27,
    });
    await new Promise((r) => setTimeout(r, 100));
  }

  async setViewport(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: mobile ? 2 : 1,
      mobile,
    });
  }
}

const browserPath = findBrowser();

test('navegador real: modal de video, salto a mazo, foco en Esc y 0 scroll horizontal a 375 px', { skip: !browserPath }, async () => {
  assert.ok(fs.existsSync(path.join(distDir, 'index.html')), 'Ejecuta npm run build antes de npm run test:browser');

  const { server, baseUrl } = await startStaticServer();
  const chrome = await launchChrome(browserPath);

  let ws;
  try {
    const targetsRes = await fetch(`http://127.0.0.1:${chrome.port}/json/list`);
    const targets = await targetsRes.json();
    const pageTarget = targets.find((t) => t.type === 'page');
    assert.ok(pageTarget?.webSocketDebuggerUrl, 'No se encontró pestaña de página en DevTools');

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    const cdp = new CDPClient(ws);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.setViewport(1440, 900, false);

    // 0. Vista inicial Cuadrícula por defecto (sin localStorage) y preferencia Lista persistente
    await cdp.goto(`${baseUrl}/`);
    const defaultView = await cdp.eval(`(() => {
      const grid = document.querySelector('[data-card-grid]');
      const gridBtn = document.querySelector('[data-view-btn="grid"]');
      const listBtn = document.querySelector('[data-view-btn="list"]');
      return {
        view: grid.dataset.view,
        gridPressed: gridBtn.getAttribute('aria-pressed'),
        gridActive: gridBtn.classList.contains('active'),
        listPressed: listBtn.getAttribute('aria-pressed'),
      };
    })()`);
    assert.equal(defaultView.view, 'grid', 'Un visitante nuevo debe entrar en vista Cuadrícula');
    assert.equal(defaultView.gridPressed, 'true', 'El botón Cuadrícula debe iniciar activo');
    assert.equal(defaultView.gridActive, true, 'El botón Cuadrícula debe iniciar con clase active');
    assert.equal(defaultView.listPressed, 'false', 'El botón Lista no debe iniciar activo');

    const listPersist = await cdp.eval(`(() => {
      document.querySelector('[data-view-btn="list"]').click();
      return {
        view: document.querySelector('[data-card-grid]').dataset.view,
        stored: localStorage.getItem('edhatsu:catalog-view'),
      };
    })()`);
    assert.equal(listPersist.view, 'list', 'Pulsar Lista debe cambiar la vista');
    assert.equal(listPersist.stored, 'list', 'La preferencia Lista debe guardarse en localStorage');
    await cdp.goto(`${baseUrl}/`);
    const afterReload = await cdp.eval(`(() => {
      const grid = document.querySelector('[data-card-grid]');
      const listBtn = document.querySelector('[data-view-btn="list"]');
      const before = { view: grid.dataset.view, listPressed: listBtn.getAttribute('aria-pressed') };
      document.querySelector('[data-view-btn="grid"]').click();
      return { ...before, afterGrid: grid.dataset.view };
    })()`);
    assert.equal(afterReload.view, 'list', 'Al recargar debe respetarse la preferencia Lista guardada');
    assert.equal(afterReload.listPressed, 'true', 'El botón Lista debe quedar activo al recargar');
    assert.equal(afterReload.afterGrid, 'grid', 'Al volver a Cuadrícula debe guardarse la nueva vista');

    // 0a. Vista Cuadrícula: recorte de 2 líneas, carátula de mazo, blur/opacidad y Play sincronizado
    await cdp.goto(`${baseUrl}/`);
    const feedControls = await cdp.eval(`(() => {
      const grid = document.querySelector('[data-card-grid]');
      const listBtn = document.querySelector('[data-view-btn="list"]');
      const gridBtn = document.querySelector('[data-view-btn="grid"]');
      const cards = [...document.querySelectorAll('[data-catalog-card]')];

      // 1) Recorte de descripción en 2 líneas exactas y altura uniforme en fila de 3 columnas (Álbum)
      gridBtn.click();
      const visibleCards = cards.filter((c) => !c.hidden);
      const summaryStatsGrid = visibleCards.map((c) => {
        const p = c.querySelector('.card-summary');
        const cs = getComputedStyle(p);
        const lh = parseFloat(cs.lineHeight);
        const lines = c.classList.contains('title-on-cover') ? 3 : 2;
        return {
          display: cs.display,
          webkitLineClamp: cs.webkitLineClamp,
          overflow: cs.overflow,
          height: p.getBoundingClientRect().height,
          maxAllowed: lh * lines + 2,
          lines,
          cardHeight: Math.round(c.getBoundingClientRect().height),
        };
      });
      const firstRowHeights = summaryStatsGrid.slice(0, 3).map((s) => s.cardHeight);
      const uniformFirstRow = Math.max(...firstRowHeights) - Math.min(...firstRowHeights) <= 1;

      // 1b) Que el botón Ver video en Reels no se monte sobre el título de la carátula
      const reelCards = visibleCards.filter((c) => c.dataset.kind === 'video' && c.classList.contains('title-on-cover'));
      const reelOverlap = reelCards.map((c) => {
        const titleRect = c.querySelector('.cover-title-big').getBoundingClientRect();
        const btnRect = c.querySelector('.cover-video-btn').getBoundingClientRect();
        return {
          id: c.dataset.cardId,
          titleBottom: Math.round(titleRect.bottom),
          btnTop: Math.round(btnRect.top),
          gap: Math.round(btnRect.top - titleRect.bottom),
        };
      });
      const reelButtonsClearTitle = reelOverlap.every((r) => r.gap >= 4);

      // 2) Carátula del mazo "Pídeselo a la IA" con object-fit: contain
      const deckImg = document.querySelector('article.lab-card .card-cover img[src="/recursos/pideselo-a-la-ia.webp"]');
      const deckObjectFit = deckImg ? getComputedStyle(deckImg).objectFit : '';

      // 3) Sincronización del botón amarillo ▶ con .lab-dock en vista Álbum y Tracklist
      const speakBtns = [...document.querySelectorAll('[data-card-speak]')];
      const btn1 = speakBtns[0];
      const btn2 = speakBtns[1];
      const hasSpeech = 'speechSynthesis' in window;
      btn1.click();
      const albumState = {
        modalOpen: document.getElementById('lab-modal').open,
        dockTitle: document.getElementById('dock-now-title')?.textContent || '',
        expectedTitle1: btn1.dataset.speakHeading || '',
        dockPauseVisible: !document.querySelector('#dock-play .dock-icon-pause')?.hidden,
        btn1Playing: btn1.classList.contains('is-playing'),
        btn1PauseVisible: !btn1.querySelector('.cover-pause-icon')?.hidden,
      };
      btn2.click();
      const switchedState = {
        dockTitle: document.getElementById('dock-now-title')?.textContent || '',
        expectedTitle2: btn2.dataset.speakHeading || '',
        btn1Reset: !btn1.classList.contains('is-playing') && Boolean(btn1.querySelector('.cover-pause-icon')?.hidden),
        btn2Playing: btn2.classList.contains('is-playing') && !btn2.querySelector('.cover-pause-icon')?.hidden,
      };
      document.getElementById('audio-stop')?.click();
      const stoppedState = {
        dockTitle: document.getElementById('dock-now-title')?.textContent || '',
        btn2Reset: !btn2.classList.contains('is-playing'),
      };

      // Tracklist: vista compacta + Play sincronizado
      listBtn.click();
      const afterList = grid.dataset.view;
      const summaryMaxList = Math.max(
        ...cards.map((c) => {
          const p = c.querySelector('.card-summary');
          const lh = parseFloat(getComputedStyle(p).lineHeight);
          return p.getBoundingClientRect().height - (lh + 2);
        }),
      );
      btn1.click();
      const listPlayState = {
        dockTitle: document.getElementById('dock-now-title')?.textContent || '',
        btn1Playing: btn1.classList.contains('is-playing'),
      };
      document.getElementById('audio-stop')?.click();
      gridBtn.click();
      const afterGrid = grid.dataset.view;

      // 4) Blur y opacidad >= 0.92 en header.header, .lab-dock y #audio-panel (Día y Noche)
      const parseAlpha = (bg) => {
        const m = bg.match(/rgba\\([^,]+,[^,]+,[^,]+,\\s*([\\d.]+)\\)/);
        return m ? parseFloat(m[1]) : 1;
      };
      const audioBtn = document.getElementById('dock-audio-btn');
      if (audioBtn && !audioBtn.hidden) audioBtn.click();
      const readChromeStyles = () => {
        const header = document.querySelector('header.header');
        const dock = document.getElementById('lab-dock');
        const panel = document.getElementById('audio-panel');
        return [header, dock, panel].map((el) => {
          const cs = getComputedStyle(el);
          return {
            backdrop: cs.backdropFilter || cs.webkitBackdropFilter || 'none',
            alpha: parseAlpha(cs.backgroundColor),
          };
        });
      };
      const reducedTransparency = window.matchMedia('(prefers-reduced-transparency: reduce)').matches;
      const dayStyles = readChromeStyles();
      document.documentElement.dataset.theme = 'dark';
      const nightStyles = readChromeStyles();
      delete document.documentElement.dataset.theme;
      if (audioBtn && !audioBtn.hidden) document.getElementById('audio-close')?.click();

      return {
        afterList,
        afterGrid,
        hasSpeech,
        summaryDisplays: [...new Set(summaryStatsGrid.map((s) => s.display))],
        summaryAllClamped: summaryStatsGrid.every((s) => s.height <= s.maxAllowed && s.webkitLineClamp === String(s.lines) && s.overflow === 'hidden'),
        summaryMaxList,
        uniformFirstRow,
        reelButtonsClearTitle,
        reelOverlap,
        deckObjectFit,
        albumState,
        switchedState,
        stoppedState,
        listPlayState,
        reducedTransparency,
        dayStyles,
        nightStyles,
      };
    })()`, true);
    assert.equal(feedControls.afterList, 'list', 'El botón Tracklist debe activar data-view="list"');
    assert.equal(feedControls.afterGrid, 'grid', 'El botón Álbum debe volver a data-view="grid"');
    assert.equal(
      feedControls.summaryAllClamped,
      true,
      `El resumen en Álbum no debe exceder sus líneas (2 con portada, 3 sin portada) (displays: ${feedControls.summaryDisplays.join(', ')})`,
    );
    assert.ok(feedControls.summaryMaxList <= 0, 'El resumen en Tracklist no debe exceder 1 línea');
    assert.equal(feedControls.uniformFirstRow, true, 'Las 3 tarjetas de la fila deben mantener altura uniforme');
    assert.equal(feedControls.reelButtonsClearTitle, true, 'El botón Ver video no debe montarse sobre el título en Reels: ' + JSON.stringify(feedControls.reelOverlap));
    assert.equal(feedControls.deckObjectFit, 'contain', 'La carátula de Pídeselo a la IA debe usar object-fit: contain');
    assert.equal(feedControls.albumState.modalOpen, false, 'El Play directo en tarjeta no debe abrir el modal');
    if (feedControls.hasSpeech) {
      assert.equal(feedControls.albumState.dockTitle, feedControls.albumState.expectedTitle1, 'La barra inferior debe mostrar el título de la ficha activa');
      assert.equal(feedControls.albumState.dockPauseVisible, true, 'El botón central del dock debe cambiar a pausa');
      assert.equal(feedControls.albumState.btn1Playing, true, 'El botón amarillo de la tarjeta activa debe marcar estado de reproducción');
      assert.equal(feedControls.albumState.btn1PauseVisible, true, 'El botón amarillo activo debe mostrar el ícono de pausa');
      assert.equal(feedControls.switchedState.dockTitle, feedControls.switchedState.expectedTitle2, 'Al cambiar de ficha el dock debe actualizar el título');
      assert.equal(feedControls.switchedState.btn1Reset, true, 'Al cambiar de ficha el botón anterior debe volver a ▶');
      assert.equal(feedControls.switchedState.btn2Playing, true, 'La nueva ficha debe activar su botón en pausa');
      assert.equal(feedControls.stoppedState.dockTitle, 'Escuchar Edhatsu Lab', 'Al detener el dock debe volver al estado inicial');
      assert.equal(feedControls.stoppedState.btn2Reset, true, 'Al detener el botón de la tarjeta debe volver a ▶');
      assert.equal(feedControls.listPlayState.dockTitle, feedControls.albumState.expectedTitle1, 'Tracklist debe sincronizar .lab-dock al pulsar ▶');
      assert.equal(feedControls.listPlayState.btn1Playing, true, 'Tracklist debe marcar activo el botón amarillo al pulsar ▶');
    }
    for (const st of [...feedControls.dayStyles, ...feedControls.nightStyles]) {
      assert.ok(st.alpha >= 0.92, `Opacidad insuficiente (${st.alpha}) en header/dock/panel`);
      if (!feedControls.reducedTransparency) {
        assert.match(st.backdrop, /blur\(12px\)/, `Falta backdrop-filter: blur(12px) (actual: ${st.backdrop})`);
      }
    }

    // 0b. Filtros reales por formato y desplegable de # Temas
    const filterCheck = await cdp.eval(`(() => {
      const cards = [...document.querySelectorAll('[data-catalog-card]')];
      const total = cards.length;
      const initialVisible = cards.filter((c) => getComputedStyle(c).display !== 'none').length;
      // 0b. Filtros reales por los 4 pilares (Cursos, Recursos, Lab, Bitácora) y desplegable de # Temas
      document.querySelector('[data-kind-btn="bitacora"]').click();
      const visibleBitacora = cards.filter((c) => getComputedStyle(c).display !== 'none');
      const hiddenNonBitacora = cards.filter((c) => c.dataset.pillar !== 'bitacora' && getComputedStyle(c).display === 'none');
      document.querySelector('[data-kind-btn="lab"]').click();
      const visibleLab = cards.filter((c) => getComputedStyle(c).display !== 'none');
      const labHasExpAndVideo =
        visibleLab.some((c) => c.dataset.kind === 'experimento') && visibleLab.some((c) => c.dataset.kind === 'video');
      document.querySelector('[data-kind-btn="recursos"]').click();
      const visibleRecursos = cards.filter((c) => getComputedStyle(c).display !== 'none');
      document.querySelector('[data-kind-btn="todo"]').click();
      const toggle = document.querySelector('[data-tags-toggle]');
      const tagRow = document.querySelector('[data-tag-row]');
      const rowInitiallyHidden = tagRow.hidden;
      toggle.click();
      const rowAfterToggle = tagRow.hidden;
      const firstTagBtn = tagRow.querySelector('[data-tag-btn]');
      firstTagBtn.click();
      const visibleAfterTag = cards.filter((c) => getComputedStyle(c).display !== 'none').length;
      document.querySelector('[data-clear-btn]').click();
      const visibleAfterClear = cards.filter((c) => getComputedStyle(c).display !== 'none').length;
      return {
        total,
        initialVisible,
        visibleBitacoraCount: visibleBitacora.length,
        allVisibleAreBitacora: visibleBitacora.every((c) => c.dataset.pillar === 'bitacora'),
        hiddenNonBitacoraCount: hiddenNonBitacora.length,
        labHasExpAndVideo,
        visibleRecursosCount: visibleRecursos.length,
        allVisibleAreRecursos: visibleRecursos.every((c) => c.dataset.pillar === 'recursos'),
        rowInitiallyHidden,
        rowAfterToggle,
        visibleAfterTag,
        visibleAfterClear,
      };
    })()`);
    assert.equal(filterCheck.allVisibleAreBitacora, true, 'Al filtrar por Bitácora solo deben verse tarjetas del pilar Bitácora (notas + Substack)');
    assert.ok(filterCheck.visibleBitacoraCount >= 2 && filterCheck.hiddenNonBitacoraCount > 0, 'Bitácora debe agrupar notas y Substack, ocultando el resto');
    assert.equal(filterCheck.labHasExpAndVideo, true, 'Lab debe agrupar Experimentos y Videos conservando sus formatos');
    assert.equal(filterCheck.allVisibleAreRecursos, true, 'Recursos debe mostrar solo tarjetas del pilar Recursos');
    assert.ok(filterCheck.visibleRecursosCount >= 3, 'Recursos debe incluir los 3 mazos actuales');
    assert.equal(filterCheck.rowInitiallyHidden, true, 'La fila de temas debe iniciar oculta detrás de # Temas');
    assert.equal(filterCheck.rowAfterToggle, false, 'Pulsar # Temas debe desplegar las etiquetas');
    assert.ok(filterCheck.visibleAfterTag > 0 && filterCheck.visibleAfterTag < filterCheck.total, 'Filtrar por etiqueta debe reducir las tarjetas visibles');
    assert.equal(filterCheck.visibleAfterClear, filterCheck.initialVisible, 'Limpiar debe restaurar la vista inicial de tarjetas');

    // 0c. Interactividad avanzada: cola en localStorage, hashtags en tarjeta, volteo 3D en mazo,
    //     video quick-play, métrica de experimento, Chat contextual y Copiar enlace en modal
    const interactivityCheck = await cdp.eval(`(async () => {
      // Cola de reproducción (+ Cola -> localStorage -> desplegable en .lab-dock -> Vaciar)
      const qBtn = document.querySelector('[data-card-queue]');
      qBtn.click();
      const storedQueue = JSON.parse(localStorage.getItem('edhatsu_audio_queue') || '[]');
      const queueLabelAfterAdd = document.getElementById('dock-queue-label')?.textContent || '';
      const qToggleBtn = document.getElementById('dock-queue-btn');
      qToggleBtn?.click();
      const queuePanelVisible = !document.getElementById('queue-panel')?.hidden;
      document.getElementById('queue-clear-btn')?.click();
      const queueLabelAfterClear = document.getElementById('dock-queue-label')?.textContent || '';
      document.getElementById('queue-close')?.click();

      // Hashtag clickeable en tarjeta sincronizado con # Temas
      const cards = [...document.querySelectorAll('[data-catalog-card]')];
      const initialVisibleCards = cards.filter((c) => getComputedStyle(c).display !== 'none').length;
      const firstCardTag = document.querySelector('[data-card-tag]');
      const tagLabel = firstCardTag.dataset.cardTagLabel || '';
      firstCardTag.click();
      const visibleAfterCardTag = cards.filter((c) => getComputedStyle(c).display !== 'none').length;
      const themesLabelAfterCardTag = document.querySelector('[data-tags-toggle-label]')?.textContent || '';
      const cardTagActive = firstCardTag.classList.contains('is-active');
      firstCardTag.click();
      const visibleAfterSecondClick = cards.filter((c) => getComputedStyle(c).display !== 'none').length;

      // Mazo: volteo 3D en carátula ("Ver 1 carta" <-> "Portada")
      const flipBtn = document.querySelector('[data-deck-flip]');
      const mazoCard = flipBtn.closest('[data-catalog-card]');
      flipBtn.click();
      const mazoFlipped = mazoCard.classList.contains('is-flipped');
      const flipLabelAfter = flipBtn.querySelector('[data-deck-flip-label]')?.textContent || '';
      flipBtn.click();
      const mazoUnflipped = !mazoCard.classList.contains('is-flipped');

      // Experimento: dato en hover honesto (EXP-001)
      const expMetricText = document.querySelector('.exp-hover-metric')?.textContent?.trim() || '';

      // Video quick-play abre dialog y carga embed directo
      const videoQuick = document.querySelector('[data-video-quickplay="video-ctr-alto-no-significa-ventas"]');
      videoQuick.click();
      const dialog = document.getElementById('lab-modal');
      const quickVideoOpen = dialog.open;
      const quickVideoIframes = dialog.querySelectorAll('iframe').length;
      const hasPermalink = Boolean([...document.querySelectorAll('#lab-modal-ctas a')].some((a) => a.textContent.includes('Ver ficha completa')));
      const copyLinkBtn = document.getElementById('modal-copy-link-btn');
      copyLinkBtn.click();
      await new Promise((r) => setTimeout(r, 30));
      const copyLinkLabel = document.getElementById('modal-copy-link-label')?.textContent || '';
      dialog.close();
      await new Promise((r) => setTimeout(r, 30));

      // Chat contextual desde tarjeta con 2 chips rápidos resueltos en local
      const cardChatBtn = document.querySelector('[data-card-chat]');
      cardChatBtn.click();
      const chatSheet = document.getElementById('chat-sheet');
      const chatOpen = !chatSheet.hidden;
      const ctxCard = chatSheet.querySelector('.ctx-card');
      const ctxChips = [...chatSheet.querySelectorAll('[data-ctx-prompt]')].map((b) => b.textContent);
      chatSheet.querySelector('[data-ctx-prompt]')?.click();
      const botReplies = [...chatSheet.querySelectorAll('.msg-bot')].map((m) => m.textContent || '');
      const lastBotReply = botReplies[botReplies.length - 1] || '';
      document.getElementById('chat-close')?.click();

      return {
        storedQueueLen: storedQueue.length,
        queueLabelAfterAdd,
        queuePanelVisible,
        queueLabelAfterClear,
        tagLabel,
        visibleAfterCardTag,
        themesLabelAfterCardTag,
        cardTagActive,
        visibleAfterSecondClick,
        totalCards: cards.length,
        initialVisibleCards,
        mazoFlipped,
        flipLabelAfter,
        mazoUnflipped,
        expMetricText,
        quickVideoOpen,
        quickVideoIframes,
        hasPermalink,
        copyLinkLabel,
        chatOpen,
        hasCtxCard: Boolean(ctxCard),
        ctxChips,
        lastBotReply,
      };
    })()`, true);

    assert.equal(interactivityCheck.storedQueueLen, 1, 'Pulsar + debe guardar la ficha en localStorage (edhatsu_audio_queue)');
    assert.equal(interactivityCheck.queueLabelAfterAdd, 'Cola (1)', 'El dock debe actualizar el contador a Cola (1)');
    assert.equal(interactivityCheck.queuePanelVisible, true, 'El desplegable de la cola debe abrirse desde .lab-dock');
    assert.equal(interactivityCheck.queueLabelAfterClear, 'Cola (0)', 'Vaciar la cola debe volver el contador a Cola (0)');
    assert.equal(interactivityCheck.cardTagActive, true, 'El chip #hashtag pulsado debe marcarse activo');
    assert.equal(interactivityCheck.themesLabelAfterCardTag, `#${interactivityCheck.tagLabel}`, 'El hashtag de tarjeta debe sincronizar # Temas');
    assert.ok(interactivityCheck.visibleAfterCardTag > 0 && interactivityCheck.visibleAfterCardTag < interactivityCheck.totalCards, 'El hashtag de tarjeta debe filtrar el catálogo');
    assert.equal(interactivityCheck.visibleAfterSecondClick, interactivityCheck.initialVisibleCards, 'Un segundo clic en el hashtag debe limpiar el filtro');
    assert.equal(interactivityCheck.mazoFlipped, true, 'Ver 1 carta debe voltear la carátula del mazo en 3D');
    assert.equal(interactivityCheck.flipLabelAfter, 'Portada', 'El botón del mazo debe cambiar a Portada al voltearse');
    assert.equal(interactivityCheck.mazoUnflipped, true, 'Pulsar Portada debe regresar a la carátula');
    assert.ok(interactivityCheck.expMetricText.length > 0, 'El experimento debe incluir etiqueta de dato/estado en hover');
    assert.equal(interactivityCheck.quickVideoOpen, true, 'El botón rápido de video debe abrir el modal <dialog>');
    assert.equal(interactivityCheck.quickVideoIframes, 1, 'El botón rápido de video debe cargar el reproductor embebido al clic');
    assert.equal(interactivityCheck.hasPermalink, true, 'El modal Quick Peek debe incluir enlace a la ficha completa');
    assert.equal(interactivityCheck.copyLinkLabel, '✓ Copiado', 'Copiar enlace debe confirmar con ✓ Copiado');
    assert.equal(interactivityCheck.chatOpen, true, 'Preguntar sobre esto debe abrir el drawer Chat del Lab');
    assert.equal(interactivityCheck.hasCtxCard, true, 'El Chat del Lab debe precargar la tarjeta de contexto de la ficha');
    assert.deepEqual(interactivityCheck.ctxChips, ['Resúmeme esto en 3 puntos', '¿Cómo lo aplico hoy?'], 'Debe mostrar los 2 chips rápidos');
    assert.match(interactivityCheck.lastBotReply, /Resumen en 3 puntos/, 'Los chips contextuales deben responder localmente sin servidor');

    // 0d. Parte A (5 correcciones puntuales): sync inmediato de dock+thumb, flip 3D sin recorte,
    //     chips redondeados en Chat del Lab (Día/Noche), alineación Álbum/Tracklist y Quick Peek no-video
    const partACheck = await cdp.eval(`(async () => {
      const gridBtn = document.querySelector('[data-view-btn="grid"]');
      const listBtn = document.querySelector('[data-view-btn="list"]');
      gridBtn.click();

      // 1) Sync inmediato de #dock-now-title, #dock-now-sub y #dock-thumb al pulsar ▶ en mazo con portada
      const mazoCard = document.querySelector('[data-card-id="mazo-pideselo-a-la-ia"]');
      const mazoPlay = mazoCard.querySelector('[data-card-speak]');
      mazoPlay.click();
      const dockSync = {
        title: document.getElementById('dock-now-title')?.textContent || '',
        sub: document.getElementById('dock-now-sub')?.textContent || '',
        thumbSrc: document.getElementById('dock-thumb')?.getAttribute('src') || '',
        thumbIsLogo: document.getElementById('dock-thumb')?.classList.contains('is-logo'),
        btnPlaying: mazoPlay.classList.contains('is-playing'),
      };
      document.getElementById('audio-stop')?.click();

      // 2) Flip 3D en "Pídeselo a la IA": padding, box-sizing y texto "AS · CONTEXTO" sin recorte izquierdo
      const mazoFlipBtn = mazoCard.querySelector('[data-deck-flip]');
      mazoFlipBtn.click();
      await new Promise((r) => setTimeout(r, 460));
      const backFace = mazoCard.querySelector('.deck-face-back');
      const backCs = getComputedStyle(backFace);
      const coverRect = mazoCard.querySelector('.card-cover').getBoundingClientRect();
      const codeRect = mazoCard.querySelector('.deck-sample-code').getBoundingClientRect();
      const flipGeometry = {
        boxSizing: backCs.boxSizing,
        paddingLeft: parseFloat(backCs.paddingLeft),
        paddingRight: parseFloat(backCs.paddingRight),
        codeText: mazoCard.querySelector('.deck-sample-code')?.textContent?.trim() || '',
        leftMarginInsideCover: Math.round(codeRect.left - coverRect.left),
        rightMarginInsideCover: Math.round(coverRect.right - codeRect.right),
      };
      mazoFlipBtn.click();

      // 3) Chips redondeados en Chat del Lab (Día y Noche)
      mazoCard.querySelector('[data-card-chat]').click();
      const readChipStyles = () => {
        const chipsWrap = document.querySelector('#chat-messages .ctx-card .chips');
        const chip = document.querySelector('#chat-messages .ctx-card [data-ctx-prompt]');
        const wCs = getComputedStyle(chipsWrap);
        const cCs = getComputedStyle(chip);
        return {
          wrapDisplay: wCs.display,
          wrapFlexWrap: wCs.flexWrap,
          wrapGap: parseFloat(wCs.columnGap || wCs.gap || '0'),
          borderRadius: parseFloat(cCs.borderTopLeftRadius),
          paddingLeft: parseFloat(cCs.paddingLeft),
          paddingTop: parseFloat(cCs.paddingTop),
          bg: cCs.backgroundColor,
          color: cCs.color,
        };
      };
      const chipsDay = readChipStyles();
      document.documentElement.dataset.theme = 'dark';
      const chipsNight = readChipStyles();
      delete document.documentElement.dataset.theme;
      document.getElementById('chat-close')?.click();

      // 4a) Cuadrícula: hashtags legibles en fila propia, sin recorte ni máscara, y pies alineados en la primera fila
      const visibleCards = [...document.querySelectorAll('[data-catalog-card]')].filter((c) => !c.hidden);
      const tagsReadable = visibleCards.every((c) => {
        const t = c.querySelector('.tags');
        const cs = getComputedStyle(t);
        const mask = cs.maskImage || cs.webkitMaskImage || 'none';
        const tagBtn = c.querySelector('.tag-btn');
        const btnCs = getComputedStyle(tagBtn);
        const cardRect = c.getBoundingClientRect();
        const tagRect = tagBtn.getBoundingClientRect();
        const footRect = c.querySelector('.card-foot').getBoundingClientRect();
        const rightRect = c.querySelector('.foot-right').getBoundingClientRect();
        return (
          cs.flexWrap === 'wrap' &&
          mask === 'none' &&
          cs.overflow === 'visible' &&
          btnCs.textOverflow !== 'ellipsis' &&
          btnCs.whiteSpace === 'nowrap' &&
          tagRect.right <= cardRect.right + 1 &&
          tagRect.width >= tagBtn.scrollWidth - 1 &&
          rightRect.top >= tagRect.bottom - 1 &&
          footRect.height > 0
        );
      });
      const firstRowFootTops = visibleCards.slice(0, 3).map((c) => Math.round(c.querySelector('.card-foot').getBoundingClientRect().top));
      const firstRowInfo = visibleCards.slice(0, 3).map((c) => ({
        id: c.dataset.cardId,
        footTop: Math.round(c.querySelector('.card-foot').getBoundingClientRect().top),
        footH: Math.round(c.querySelector('.card-foot').getBoundingClientRect().height),
        cardH: Math.round(c.getBoundingClientRect().height),
        tagsH: Math.round(c.querySelector('.tags').getBoundingClientRect().height),
        tags: c.querySelector('.tags')?.textContent?.trim(),
      }));
      const firstRowFootAligned = Math.max(...firstRowFootTops) - Math.min(...firstRowFootTops) <= 2;

      // 4b) Al voltear un mazo y cambiar a Lista, debe volver automáticamente a su portada (sin cuadro blanco)
      mazoFlipBtn.click();
      const flippedBeforeList = mazoCard.classList.contains('is-flipped');
      listBtn.click();
      const unflippedAfterList = !mazoCard.classList.contains('is-flipped');
      const flipLabelAfterList = mazoFlipBtn.querySelector('[data-deck-flip-label]')?.textContent || '';
      const viewToggleLabels = [gridBtn.textContent.trim(), listBtn.textContent.trim()];

      // 4c) Lista: ↗ en Substack y $0+ en Mazos centrados verticalmente con botones de acción
      const centerDiff = (row, selector) => {
        const el = row.querySelector(selector);
        const ref = row.querySelector('.cover-play');
        const r1 = el.getBoundingClientRect();
        const r2 = ref.getBoundingClientRect();
        return Math.abs((r1.top + r1.height / 2) - (r2.top + r2.height / 2));
      };
      const listCardHeights = [...document.querySelectorAll('[data-catalog-card]')].map((c) =>
        Math.round(c.getBoundingClientRect().height),
      );
      const listUniform = Math.max(...listCardHeights) - Math.min(...listCardHeights) <= 1;
      const substackRow = document.querySelector('.lab-card.kind-substack');
      const mazoRow = document.querySelector('.lab-card.kind-mazo');
      const substackArrowDiff = centerDiff(substackRow, '.ext-arrow');
      const mazoPriceLabel = mazoRow.querySelector('.cover-label')?.textContent?.trim() || '';
      gridBtn.click();

      // 5) Vista rápida (Quick Peek) en fichas no-video (Experimentos, Mazos, Substack, Bitácora)
      const nonVideoKinds = ['experimento', 'mazo', 'substack', 'bitacora'];
      const quickPeekCoverage = nonVideoKinds.every((k) =>
        [...document.querySelectorAll('.lab-card.kind-' + k)].every((c) => Boolean(c.querySelector('[data-quick-peek]'))),
      );
      const videoHasNoQuickPeek = [...document.querySelectorAll('.lab-card.kind-video')].every(
        (c) => !c.querySelector('[data-quick-peek]'),
      );
      const expPeekBtn = document.querySelector('.lab-card.kind-experimento [data-quick-peek]');
      expPeekBtn.click();
      const dialog = document.getElementById('lab-modal');
      const peekOpen = dialog.open;
      const peekUrlHasFicha = window.location.search.includes('ficha=lab-');
      const peekHasTools = Boolean(
        document.getElementById('modal-read-btn') &&
        document.getElementById('modal-copy-btn') &&
        document.getElementById('modal-copy-link-btn'),
      );
      document.getElementById('modal-copy-link-btn').click();
      await new Promise((r) => setTimeout(r, 30));
      const peekCopyLabel = document.getElementById('modal-copy-link-label')?.textContent || '';
      dialog.close();
      await new Promise((r) => setTimeout(r, 40));

      return {
        dockSync,
        flipGeometry,
        chipsDay,
        chipsNight,
        tagsReadable,
        firstRowFootAligned,
        firstRowInfo,
        flippedBeforeList,
        unflippedAfterList,
        flipLabelAfterList,
        viewToggleLabels,
        substackArrowDiff,
        mazoPriceLabel,
        listUniform,
        listCardHeights,
        quickPeekCoverage,
        videoHasNoQuickPeek,
        peekOpen,
        peekUrlHasFicha,
        peekHasTools,
        peekCopyLabel,
      };
    })()`, true);

    assert.equal(partACheck.dockSync.title, 'Pídeselo a la IA', 'El título de .lab-dock debe actualizarse al instante');
    assert.notEqual(partACheck.dockSync.sub, 'Toca ▶ en cualquier ficha', 'El subtítulo de .lab-dock debe actualizarse al instante');
    assert.equal(partACheck.dockSync.thumbSrc, '/recursos/pideselo-a-la-ia.webp', 'La miniatura de .lab-dock debe actualizarse a la portada');
    assert.equal(partACheck.dockSync.thumbIsLogo, false, 'La miniatura de portada no debe quedar con clase is-logo');
    assert.equal(partACheck.dockSync.btnPlaying, true, 'El botón de la tarjeta debe marcar estado activo al instante');

    assert.equal(partACheck.flipGeometry.boxSizing, 'border-box', 'La cara trasera 3D debe usar box-sizing: border-box');
    assert.ok(partACheck.flipGeometry.paddingLeft >= 18 && partACheck.flipGeometry.paddingRight >= 18, 'La cara trasera 3D debe tener padding horizontal limpio');
    assert.ok(partACheck.flipGeometry.leftMarginInsideCover >= 12, `AS · CONTEXTO queda muy pegado/cortado al borde izquierdo (${partACheck.flipGeometry.leftMarginInsideCover}px)`);

    for (const st of [partACheck.chipsDay, partACheck.chipsNight]) {
      assert.equal(st.wrapDisplay, 'flex', 'Los chips del chat contextual deben ir en flex');
      assert.equal(st.wrapFlexWrap, 'wrap', 'Los chips del chat contextual deben permitir flex-wrap: wrap');
      assert.ok(st.wrapGap >= 8, `Gap insuficiente entre chips (${st.wrapGap}px)`);
      assert.ok(st.borderRadius >= 999, `Los chips deben ser redondeados (radius=${st.borderRadius}px)`);
      assert.ok(st.paddingLeft >= 10 && st.paddingTop >= 5, 'Los chips deben tener padding cómodo');
    }

    assert.equal(partACheck.tagsReadable, true, 'Los hashtags en Cuadrícula deben leerse completos en su propia fila, sin recorte ni máscara');
    assert.equal(partACheck.firstRowFootAligned, true, 'El pie de tarjeta y fecha deben quedar alineados en la fila de 3 columnas: ' + JSON.stringify(partACheck.firstRowInfo));
    assert.equal(partACheck.flippedBeforeList, true, 'El mazo debe voltearse antes de probar el cambio a Lista');
    assert.equal(partACheck.unflippedAfterList, true, 'Al cambiar a Lista, las tarjetas volteadas deben volver automáticamente a su portada');
    assert.equal(partACheck.flipLabelAfterList, 'Ver 1 carta', 'Al volver a portada en Lista el botón debe restaurar Ver 1 carta');
    assert.deepEqual(partACheck.viewToggleLabels, ['Cuadrícula', 'Lista'], 'El selector de vista debe llamarse Cuadrícula / Lista');
    assert.ok(partACheck.substackArrowDiff <= 3, `El ícono ↗ en Tracklist debe alinearse al centro (diff=${partACheck.substackArrowDiff}px)`);
    assert.match(partACheck.mazoPriceLabel, /^Mazo · \$0\+$/, 'La etiqueta del mazo debe indicar Mazo · $0+ una sola vez');
    assert.equal(partACheck.listUniform, true, 'En vista Lista todas las tarjetas deben mantener la misma altura: ' + JSON.stringify(partACheck.listCardHeights));

    assert.equal(partACheck.quickPeekCoverage, true, 'Experimentos, Mazos, Substack y Bitácora deben tener micro-botón Quick Peek');
    assert.equal(partACheck.videoHasNoQuickPeek, true, 'Los videos ya usan Ver video y no deben duplicar Quick Peek');
    assert.equal(partACheck.peekOpen, true, 'Quick Peek debe abrir #lab-modal');
    assert.equal(partACheck.peekUrlHasFicha, true, 'Quick Peek debe actualizar ?ficha=...');
    assert.equal(partACheck.peekHasTools, true, 'Quick Peek debe ofrecer Leer en voz alta, Copiar para IA y Copiar enlace');
    assert.equal(partACheck.peekCopyLabel, '✓ Copiado', 'Copiar enlace desde Quick Peek debe confirmar con ✓ Copiado');

    // 1. Video vertical bajo clic, 2 columnas, Esc desmonta iframe y restaura foco
    const beforeClick = await cdp.eval(`(() => {
      const trigger = document.querySelector('[data-modal-id="video-google-buscador-ia-ai-mode"]');
      trigger.focus();
      trigger.click();
      const dialog = document.getElementById('lab-modal');
      return {
        open: dialog.open,
        iframes: document.querySelectorAll('iframe').length,
        hasPlayBtn: Boolean(dialog.querySelector('[data-embed-play="tiktok"]')),
        hasRelatedBtn: Boolean(dialog.querySelector('[data-related-open="mazo-campanas-en-claro"]')),
      };
    })()`);
    assert.equal(beforeClick.open, true, 'El modal de video debe abrirse');
    assert.equal(beforeClick.iframes, 0, 'Debe haber 0 iframes antes de pulsar Reproducir aquí');
    assert.equal(beforeClick.hasPlayBtn, true, 'Falta el botón ▶ Reproducir aquí');
    assert.equal(beforeClick.hasRelatedBtn, true, 'Falta la tarjeta del mazo relacionado');

    const afterClick = await cdp.eval(`(() => {
      const dialog = document.getElementById('lab-modal');
      dialog.querySelector('[data-embed-play="tiktok"]').click();
      const iframe = dialog.querySelector('iframe');
      return {
        split: dialog.classList.contains('is-video-split'),
        iframes: document.querySelectorAll('iframe').length,
        src: iframe?.getAttribute('src') || '',
      };
    })()`);
    assert.equal(afterClick.split, true, 'El modal debe activar vista en 2 columnas al cargar video vertical');
    assert.equal(afterClick.iframes, 1, 'Debe cargar exactamente 1 iframe tras el clic');
    assert.match(afterClick.src, /tiktok\.com\/player\/v1\/7719350105681267988/);

    await cdp.pressEscape();
    const afterEsc = await cdp.eval(`(() => ({
      open: document.getElementById('lab-modal').open,
      iframes: document.querySelectorAll('iframe').length,
      focusedModalId: document.activeElement?.getAttribute('data-modal-id') || '',
    }))()`);
    assert.equal(afterEsc.open, false, 'Esc debe cerrar el modal');
    assert.equal(afterEsc.iframes, 0, 'Cerrar el modal debe desmontar el iframe');
    assert.equal(
      afterEsc.focusedModalId,
      'video-google-buscador-ia-ai-mode',
      'Al cerrar el modal con Esc el foco debe volver a la tarjeta que lo abrió',
    );

    // 2. Salto al mazo relacionado, contador total de cartas y volteo de carta
    const deckState = await cdp.eval(`(() => {
      document.querySelector('[data-modal-id="video-google-buscador-ia-ai-mode"]').click();
      document.querySelector('[data-related-open="mazo-campanas-en-claro"]').click();
      const dialog = document.getElementById('lab-modal');
      const card = dialog.querySelector('.flip-single');
      card.click();
      return {
        open: dialog.open,
        split: dialog.classList.contains('is-video-split'),
        title: document.getElementById('lab-modal-title').textContent,
        text: dialog.textContent,
        flipped: card.getAttribute('aria-pressed'),
        iframes: document.querySelectorAll('iframe').length,
      };
    })()`);
    assert.equal(deckState.open, true);
    assert.equal(deckState.split, false, 'Al pasar al mazo debe volver al ancho normal');
    assert.equal(deckState.title, 'Campañas en claro');
    assert.match(deckState.text, /MUESTRA DE 3 DE 54 CARTAS/);
    assert.match(deckState.text, /PDF completo: 54 cartas/);
    assert.equal(deckState.flipped, 'true', 'La carta de muestra debe voltearse al tocarla');
    assert.equal(deckState.iframes, 0);
    await cdp.pressEscape();

    // 3. Foco al cerrar Chat del Lab y Lector de voz con Esc
    await cdp.eval(`document.getElementById('dock-chat-btn').click()`);
    await cdp.pressEscape();
    const chatClosed = await cdp.eval(`(() => ({
      hidden: document.getElementById('chat-sheet').hidden,
      activeId: document.activeElement?.id || '',
    }))()`);
    assert.equal(chatClosed.hidden, true, 'Esc debe cerrar el Chat del Lab');
    assert.equal(chatClosed.activeId, 'dock-chat-btn', 'El foco debe volver al botón Chat del Lab');

    const audioResult = await cdp.eval(`(() => {
      const btn = document.getElementById('dock-audio-btn');
      if (btn.hidden) return { skipped: true };
      btn.click();
      return { skipped: false, hidden: document.getElementById('audio-panel').hidden };
    })()`);
    if (!audioResult.skipped) {
      assert.equal(audioResult.hidden, false, 'El panel de audio debe abrirse');
      await cdp.pressEscape();
      const audioClosed = await cdp.eval(`(() => ({
        hidden: document.getElementById('audio-panel').hidden,
        activeId: document.activeElement?.id || '',
      }))()`);
      assert.equal(audioClosed.hidden, true, 'Esc debe cerrar el panel de audio');
      assert.equal(audioClosed.activeId, 'dock-audio-btn', 'El foco debe volver al botón Escuchar');

      // 3b. Al pulsar "Leer en voz alta" dentro de una ficha modal, arranca directo en la barra inferior
      //     (sin tapar el texto con panel flotante), la barra sigue clickeable encima del modal
      //     y el panel de Voces/Velocidad funciona al abrirlo desde la barra
      const modalAudio = await cdp.eval(`(() => {
        document.querySelector('[data-modal-id="bitacora-dejar-de-buscar-app-de-notas"]').click();
        const readBtn = document.getElementById('modal-read-btn');
        readBtn.click();
        const panel = document.getElementById('audio-panel');
        const panelHiddenOnStart = panel.hidden;
        const readBtnLabel = document.getElementById('modal-read-label')?.textContent || '';
        const dock = document.getElementById('lab-dock');
        const dockPlay = document.getElementById('dock-play');
        const r = dockPlay.getBoundingClientRect();
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const dockClickableOverModal = Boolean(hit && dock.contains(hit));
        document.getElementById('dock-audio-btn').click();
        const progress = document.getElementById('audio-progress');
        const fwdBtn = document.getElementById('audio-fwd');
        const backBtn = document.getElementById('audio-back');
        const rateBtn = panel.querySelector('[data-rate="1.5"]');
        rateBtn.click();
        const beforeVal = Number(progress.value);
        fwdBtn.click();
        const afterFwd = Number(progress.value);
        backBtn.click();
        const afterBack = Number(progress.value);
        return {
          panelHiddenOnStart,
          readBtnLabel,
          dockClickableOverModal,
          panelVisibleWhenOpened: !panel.hidden,
          rateActive: rateBtn.classList.contains('active'),
          hasProgress: Boolean(progress),
          totalText: document.getElementById('audio-total')?.textContent || '',
          jumpedForward: afterFwd > beforeVal,
          jumpedBack: afterBack < afterFwd,
        };
      })()`);
      assert.equal(modalAudio.panelHiddenOnStart, true, 'Leer en voz alta no debe abrir un panel flotante encima del texto');
      assert.equal(modalAudio.dockClickableOverModal, true, 'La barra inferior debe quedar encima del modal y ser clickeable');
      assert.equal(modalAudio.panelVisibleWhenOpened, true, 'El panel de Voces/Velocidad debe abrirse al tocar Escuchar en la barra');
      assert.equal(modalAudio.rateActive, true, 'Los controles de velocidad deben ser interactivos con el modal abierto');
      assert.equal(modalAudio.hasProgress, true, 'Debe existir la barra de progreso #audio-progress');
      assert.match(modalAudio.totalText, /^\d{2}:\d{2}$/, 'Debe mostrar duración estimada MM:SS');
      assert.equal(modalAudio.jumpedForward, true, 'El botón +10s debe adelantar la barra de progreso');
      assert.equal(modalAudio.jumpedBack, true, 'El botón -10s debe retroceder la barra de progreso');
      await cdp.eval(`document.getElementById('audio-stop').click()`);
      await cdp.eval(`document.getElementById('audio-close').click()`);
      await cdp.pressEscape();
    }

    // 3c. Curso de Google Ads en formato horizontal tipo álbum / audiolibro
    await cdp.goto(`${baseUrl}/cursos/curso-google-ads/`);
    const courseBefore = await cdp.eval(`(() => {
      const root = document.querySelector('[data-course-root]');
      const stage = root.querySelector('[data-lesson-stage]');
      const media = stage.querySelector('[data-stage-media]');
      const links = [...media.querySelectorAll('.course-media-links a')].map((a) => ({
        text: a.textContent.trim(),
        href: a.getAttribute('href'),
        target: a.getAttribute('target'),
      }));
      const strip = root.querySelector('[data-track-strip]');
      return {
        title: document.querySelector('h1')?.textContent?.trim() || '',
        startLabel: root.querySelector('[data-course-start-label]')?.textContent?.trim() || '',
        stageHidden: stage.hidden,
        stageNum: root.querySelector('[data-stage-num]')?.textContent?.trim() || '',
        stageTitle: root.querySelector('[data-stage-title]')?.textContent?.trim() || '',
        notesVisible: !root.querySelector('[data-stage-notes-wrap]')?.hidden,
        notesCount: root.querySelectorAll('[data-stage-notes] li').length,
        iframes: document.querySelectorAll('iframe').length,
        externalBox: Boolean(media.querySelector('.course-external-box')),
        links,
        prevDisabled: root.querySelector('[data-track-prev]').disabled,
        nextDisabled: root.querySelector('[data-track-next]').disabled,
        counter: root.querySelector('[data-track-counter]')?.textContent?.trim() || '',
        chips: root.querySelectorAll('[data-select-lesson]').length,
        stripOverflow: getComputedStyle(strip).overflowX,
        doneLabel: root.querySelector('[data-stage-done-label]')?.textContent?.trim() || '',
        hasPlayerIframeSrc: document.documentElement.innerHTML.includes('tiktok.com/player/v1/'),
      };
    })()`);
    assert.match(courseBefore.title, /Curso de Google Ads desde cero/, 'Falta la portada del curso');
    assert.equal(courseBefore.startLabel, 'Empezar clase 01', 'El botón inicial debe decir Empezar clase 01');
    assert.equal(courseBefore.stageHidden, false, 'La pista activa debe mostrarse directamente');
    assert.equal(courseBefore.stageNum, 'Pista 01', 'La pista activa inicial debe ser la 01');
    assert.match(courseBefore.stageTitle, /Cómo funciona Google Ads en 2026/, 'Debe mostrar el título de la pista 01');
    assert.equal(courseBefore.notesVisible, true, 'Deben mostrarse las notas de la pista 01');
    assert.ok(courseBefore.notesCount >= 4, 'La pista 01 debe incluir sus notas');
    assert.equal(courseBefore.iframes, 0, 'No debe haber iframes ni reproductor roto');
    assert.equal(courseBefore.externalBox, true, 'La pista 01 debe usar el bloque honesto de video externo');
    assert.equal(courseBefore.hasPlayerIframeSrc, false, 'No debe usarse el player de TikTok que devuelve Video currently unavailable');
    assert.deepEqual(
      courseBefore.links.map((l) => l.text),
      ['Abrir en TikTok ↗', 'Instagram Reels ↗'],
      'Los botones de TikTok e Instagram Reels deben estar juntos dentro del bloque del reproductor',
    );
    assert.match(courseBefore.links[0].href, /tiktok\.com\/@esedgarnavarro\/video\/7721264353961430292/);
    assert.match(courseBefore.links[1].href, /instagram\.com\/edhatsu\/reel\/DhKOnL2tQ9i/);
    assert.ok(courseBefore.links.every((l) => l.target === '_blank'), 'Los enlaces externos deben abrir en pestaña nueva');
    assert.equal(courseBefore.prevDisabled, true, '← Anterior debe iniciar deshabilitado en la pista 01');
    assert.equal(courseBefore.nextDisabled, false, 'Siguiente → debe iniciar habilitado');
    assert.equal(courseBefore.counter, 'Pista 01 / 04', 'El contador debe indicar Pista 01 / 04');
    assert.equal(courseBefore.chips, 4, 'La tira horizontal debe tener las 4 pistas');
    assert.equal(courseBefore.stripOverflow, 'auto', 'La tira de pistas debe ser horizontalmente deslizable');
    assert.equal(courseBefore.doneLabel, 'Marcar como vista', 'La etiqueta inicial de completado debe ser Marcar como vista');

    const courseNav = await cdp.eval(`(() => {
      const root = document.querySelector('[data-course-root]');
      const read = () => ({
        num: root.querySelector('[data-stage-num]')?.textContent?.trim() || '',
        title: root.querySelector('[data-stage-title]')?.textContent?.trim() || '',
        counter: root.querySelector('[data-track-counter]')?.textContent?.trim() || '',
        prevDisabled: root.querySelector('[data-track-prev]').disabled,
        nextDisabled: root.querySelector('[data-track-next]').disabled,
        doneHidden: root.querySelector('[data-stage-toggle-done]').hidden,
        doneDisplay: getComputedStyle(root.querySelector('[data-stage-toggle-done]')).display,
        upcoming: Boolean(root.querySelector('[data-stage-media] .video-placeholder')),
      });
      root.querySelector('[data-track-next]').click();
      const afterNext = read();
      root.querySelector('[data-track-prev]').click();
      const afterPrev = read();

      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const afterKeyRight = read();
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      const afterKeyLeft = read();

      root.querySelector('[data-select-lesson="3"]').click();
      const afterChip3 = read();

      const stage = root.querySelector('[data-lesson-stage]');
      const touchEvent = (type, x, y) => {
        const ev = new Event(type, { bubbles: true });
        Object.defineProperty(ev, 'changedTouches', { value: [{ clientX: x, clientY: y }] });
        return ev;
      };
      stage.dispatchEvent(touchEvent('touchstart', 100, 120));
      stage.dispatchEvent(touchEvent('touchend', 320, 122));
      const afterSwipePrev = read();

      root.querySelector('[data-select-lesson="1"]').click();
      const backToFirst = read();

      return { afterNext, afterPrev, afterKeyRight, afterKeyLeft, afterChip3, afterSwipePrev, backToFirst };
    })()`);
    assert.equal(courseNav.afterNext.num, 'Pista 02', 'Siguiente → debe pasar a la pista 02');
    assert.equal(courseNav.afterNext.counter, 'Pista 02 / 04', 'El contador debe actualizarse a Pista 02 / 04');
    assert.equal(courseNav.afterNext.upcoming, true, 'La pista 02 próxima debe mostrarse como próximamente');
    assert.equal(courseNav.afterNext.doneHidden, true, 'Una pista próxima no debe permitir marcarse como vista');
    assert.equal(courseNav.afterNext.doneDisplay, 'none', 'El botón Marcar como vista debe quedar oculto en pistas Próximamente');
    assert.equal(courseNav.afterNext.prevDisabled, false, '← Anterior debe habilitarse al salir de la pista 01');
    assert.equal(courseNav.afterNext.nextDisabled, false, 'Siguiente → debe seguir habilitado en la pista 02');
    assert.equal(courseNav.afterPrev.num, 'Pista 01', '← Anterior debe volver a la pista 01');
    assert.equal(courseNav.afterPrev.prevDisabled, true, '← Anterior debe deshabilitarse en la pista 01');
    assert.notEqual(courseNav.afterPrev.doneDisplay, 'none', 'Al volver a una pista disponible debe reaparecer Marcar como vista');
    assert.equal(courseNav.afterKeyRight.num, 'Pista 02', 'La flecha → del teclado debe avanzar de pista');
    assert.equal(courseNav.afterKeyLeft.num, 'Pista 01', 'La flecha ← del teclado debe retroceder de pista');
    assert.equal(courseNav.afterChip3.num, 'Pista 03', 'La tira horizontal debe saltar directo a la pista 03');
    assert.equal(courseNav.afterSwipePrev.num, 'Pista 02', 'Deslizar a la derecha en móvil debe volver a la pista anterior');
    assert.equal(courseNav.backToFirst.num, 'Pista 01', 'La tira debe permitir volver a la pista 01');

    const courseDone = await cdp.eval(`(() => {
      const root = document.querySelector('[data-course-root]');
      const doneBtn = root.querySelector('[data-stage-toggle-done]');
      doneBtn.click();
      const stored = JSON.parse(localStorage.getItem('edhatsu_course_progress:curso-google-ads') || '[]');
      const chip1 = root.querySelector('[data-select-lesson="1"]');
      const checkRect = chip1.querySelector('.track-check').getBoundingClientRect();
      const chipTitleRect = chip1.querySelector('.track-chip-title').getBoundingClientRect();
      return {
        trackCheckGap: Math.round(checkRect.left - chipTitleRect.right),
        stored,
        pct: root.querySelector('[data-course-progress-pct]')?.textContent?.trim() || '',
        label: root.querySelector('[data-course-progress-label]')?.textContent?.trim() || '',
        doneLabel: root.querySelector('[data-stage-done-label]')?.textContent?.trim() || '',
        doneBtnText: doneBtn.textContent.replace(/\\s+/g, ' ').trim(),
        pressed: doneBtn.getAttribute('aria-pressed'),
        checkVisible: !root.querySelector('[data-track-check="1"]')?.hidden,
        startLabel: root.querySelector('[data-course-start-label]')?.textContent?.trim() || '',
      };
    })()`);
    assert.deepEqual(courseDone.stored, [1], 'Marcar como vista debe guardar la clase en localStorage');
    assert.equal(courseDone.pct, '100%', 'La barra de progreso debe llegar a 100%');
    assert.match(courseDone.label, /1 de 1 clase vista/);
    assert.equal(courseDone.doneLabel, 'Vista', 'El botón de completado debe mostrar solo Vista');
    assert.equal(courseDone.doneBtnText, 'Vista', 'El botón no debe duplicar el check (nada de ✓ Vista ✓)');
    assert.equal(courseDone.pressed, 'true', 'El botón de completado debe quedar pulsado');
    assert.ok(!courseDone.doneBtnText.includes('✓'), 'El check debe ser solo el ícono, no texto duplicado');
    assert.equal(courseDone.checkVisible, true, 'La tira debe mostrar ✓ en la clase vista');
    assert.ok(courseDone.trackCheckGap >= 2, `El check verde no debe tocar el título de la pista (separación=${courseDone.trackCheckGap}px)`);
    assert.match(courseDone.startLabel, /Repasar clase 01/);

    await cdp.goto(`${baseUrl}/cursos/curso-google-ads/`);
    const courseReload = await cdp.eval(`(() => {
      const root = document.querySelector('[data-course-root]');
      return {
        pct: root.querySelector('[data-course-progress-pct]')?.textContent?.trim() || '',
        checkVisible: !root.querySelector('[data-track-check="1"]')?.hidden,
        doneLabel: root.querySelector('[data-stage-done-label]')?.textContent?.trim() || '',
        iframes: document.querySelectorAll('iframe').length,
      };
    })()`);
    assert.equal(courseReload.pct, '100%', 'El progreso debe persistir al recargar');
    assert.equal(courseReload.checkVisible, true, 'La clase vista debe seguir marcada al recargar');
    assert.equal(courseReload.doneLabel, 'Vista', 'Al recargar la pista vista debe mostrar solo Vista');
    assert.equal(courseReload.iframes, 0, 'Al recargar no debe haber iframes precargados');
    await cdp.eval("localStorage.removeItem('edhatsu_course_progress:curso-google-ads')");

    // 3d. Recursos: portada visible de Antes de lanzar, Gratis único y flecha ↗ sin salto de línea
    await cdp.goto(`${baseUrl}/recursos/`);
    const recursosCheck = await cdp.eval(`(() => {
      const card = [...document.querySelectorAll('article.product')].find((c) => c.textContent.includes('Antes de lanzar'));
      const img = card?.querySelector('.cover img');
      const priceText = card?.querySelector('.price')?.textContent?.replace(/\\s+/g, ' ').trim() || '';
      const coverBg = card ? getComputedStyle(card.querySelector('.cover')).backgroundColor : '';
      return {
        imgSrc: img?.getAttribute('src') || '',
        imgComplete: Boolean(img?.complete),
        naturalWidth: img?.naturalWidth || 0,
        loading: img?.getAttribute('loading') || '',
        coverBg,
        priceText,
        gratisCount: (priceText.match(/Gratis/gi) || []).length,
      };
    })()`);
    assert.equal(recursosCheck.imgSrc, '/recursos/antes-de-lanzar.webp', 'La tarjeta de Antes de lanzar debe mostrar su portada');
    assert.equal(recursosCheck.imgComplete, true, 'La portada de Antes de lanzar debe estar cargada');
    assert.ok(recursosCheck.naturalWidth > 0, 'La portada de Antes de lanzar debe tener imagen visible');
    assert.equal(recursosCheck.loading, 'eager', 'La portada de Antes de lanzar no debe quedar diferida');
    assert.ok(!/255,\\s*243,\\s*184/.test(recursosCheck.coverBg), 'La portada no debe quedar con fondo amarillo sólido');
    assert.equal(recursosCheck.priceText, 'Gratis', 'La tarjeta de Antes de lanzar debe decir solo Gratis');
    assert.equal(recursosCheck.gratisCount, 1, 'Gratis no debe repetirse');

    await cdp.goto(`${baseUrl}/recursos/campanas-en-claro/`);
    const buyCheck = await cdp.eval(`(() => {
      const actions = document.querySelector('.buy .actions');
      const btnBol = [...actions.querySelectorAll('a')].find((a) => a.textContent.includes('Aportar en bolívares'));
      const btnDl = [...actions.querySelectorAll('a')].find((a) => a.textContent.includes('Descargar'));
      const cs = getComputedStyle(btnBol);
      const rect = btnBol.getBoundingClientRect();
      const note = document.querySelector('.buy .note')?.textContent?.replace(/\\s+/g, ' ').trim() || '';
      return {
        bolText: btnBol.textContent.trim(),
        whiteSpace: cs.whiteSpace,
        display: cs.display,
        height: Math.round(rect.height),
        fontSize: parseFloat(cs.fontSize),
        dlText: btnDl.textContent.replace(/\\s+/g, ' ').trim(),
        dlTarget: btnDl.getAttribute('target'),
        dlRel: btnDl.getAttribute('rel') || '',
        note,
        hasAquiMismo: note.includes('aquí mismo'),
      };
    })()`);
    assert.match(buyCheck.bolText, /^Aportar en bolívares ↗$/, 'El botón de bolívares debe mantener la flecha ↗');
    assert.equal(buyCheck.whiteSpace, 'nowrap', 'El botón Aportar en bolívares ↗ no debe permitir salto de línea');
    assert.ok(buyCheck.display === 'inline-flex' || buyCheck.display === 'flex', 'El botón debe alinear el texto y la flecha en una sola línea');
    assert.ok(buyCheck.height <= 54, `La flecha ↗ no debe saltar a una segunda línea (alto=${buyCheck.height}px, mínimo del botón 46px)`);
    assert.match(buyCheck.dlText, /Descargar \(\$0\+\) ↗/, 'El botón de descarga debe indicar que abre fuera');
    assert.equal(buyCheck.dlTarget, '_blank', 'Descargar ($0+) ↗ debe abrir Gumroad en pestaña nueva');
    assert.match(buyCheck.dlRel, /noopener/, 'El enlace externo debe llevar rel=noopener');
    assert.equal(buyCheck.hasAquiMismo, false, 'El aviso no debe prometer abrir el modal aquí mismo');
    assert.match(buyCheck.note, /pestaña nueva/, 'El aviso debe explicar que se abre en una pestaña nueva');

    // 4. Vista móvil 375 px: 0 scroll horizontal en portada, con modal de video abierto, curso y /bio/
    await cdp.setViewport(375, 812, true);
    await cdp.goto(`${baseUrl}/`);
    const mobileHome = await cdp.eval(`(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }))()`);
    assert.ok(
      mobileHome.scrollWidth <= mobileHome.innerWidth,
      `Scroll horizontal en portada móvil: ${mobileHome.scrollWidth} > ${mobileHome.innerWidth}`,
    );

    const mobileModal = await cdp.eval(`(() => {
      document.querySelector('[data-modal-id="video-ctr-alto-no-significa-ventas"]').click();
      document.querySelector('[data-embed-play="tiktok"]').click();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    })()`);
    assert.ok(
      mobileModal.scrollWidth <= mobileModal.innerWidth,
      `Scroll horizontal en modal móvil: ${mobileModal.scrollWidth} > ${mobileModal.innerWidth}`,
    );

    await cdp.goto(`${baseUrl}/cursos/curso-google-ads/`);
    const mobileCourse = await cdp.eval(`(() => {
      document.querySelector('[data-course-start]').click();
      return {
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      };
    })()`);
    assert.ok(
      mobileCourse.scrollWidth <= mobileCourse.innerWidth,
      `Scroll horizontal en el curso móvil: ${mobileCourse.scrollWidth} > ${mobileCourse.innerWidth}`,
    );

    await cdp.goto(`${baseUrl}/bio/`);
    const mobileBio = await cdp.eval(`(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      hasDock: Boolean(document.getElementById('lab-dock')),
    }))()`);
    assert.ok(
      mobileBio.scrollWidth <= mobileBio.innerWidth,
      `Scroll horizontal en /bio/ móvil: ${mobileBio.scrollWidth} > ${mobileBio.innerWidth}`,
    );
    assert.equal(mobileBio.hasDock, false, '/bio/ no debe cargar el dock flotante');
  } finally {
    ws?.close();
    chrome.proc.kill();
    server.close();
    setTimeout(() => {
      try {
        fs.rmSync(chrome.userDataDir, { recursive: true, force: true });
      } catch {}
    }, 300);
  }
});
