/* ==========================================================================
   STUDIO INAR — «Plano vivo» · script.js (vanilla + anime.js/Lenis opcionales)
   Todo está pensado para degradar bien: si una librería no carga, la página
   se ve completa y funciona.
   ========================================================================== */
(function () {
  'use strict';

  /* ---- Única constante de WhatsApp (vacía = se oculta todo lo de WhatsApp) ---- */
  const WHATSAPP_NUMBER = "529671265446";

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const vw = () => window.innerWidth;
  const vh = () => window.innerHeight;
  if (fine) root.classList.add('fine');

  /* ======================================================================
     WhatsApp
     ====================================================================== */
  const waUrl = (msg) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
  if (!WHATSAPP_NUMBER) {
    root.classList.add('no-wa');
  } else {
    $$('[data-wa]').forEach((a) => { a.href = waUrl(a.dataset.msg || 'Hola Studio INAR'); });
  }

  /* ======================================================================
     Lenis (scroll suave opcional)
     ====================================================================== */
  let lenis = null;
  if (window.Lenis && fine && !reduce) {
    try {
      lenis = new window.Lenis({ lerp: 0.09 });
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    } catch (e) { lenis = null; }
  }
  function goTo(hash) {
    const el = $(hash);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.hasAttribute('data-wa') && WHATSAPP_NUMBER) return;
    const h = a.getAttribute('href');
    if (h.length < 2 || !$(h)) return;
    e.preventDefault();
    closeMenu();
    goTo(h);
  });

  /* ======================================================================
     Estado de horario (America/Mexico_City)
     ====================================================================== */
  const DAYS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  function mxNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const g = (t) => parts.find((p) => p.type === t).value;
    return { d: DAYS[g('weekday')], m: (parseInt(g('hour'), 10) % 24) * 60 + parseInt(g('minute'), 10) };
  }
  const SCHED = { 1: [990, 1230], 2: [990, 1230], 3: [990, 1230], 4: [990, 1230], 5: [990, 1230], 6: [600, 840], 0: null };
  const OPEN_TXT = { 1: '4:30 pm', 2: '4:30 pm', 3: '4:30 pm', 4: '4:30 pm', 5: '4:30 pm', 6: '10:00 am' };
  function statusText() {
    const { d, m } = mxNow();
    const s = SCHED[d];
    if (s && m >= s[0] && m < s[1]) return { open: true, t: 'Abierto ahora · cierra ' + (d === 6 ? '2:00 pm' : '8:30 pm') };
    if (s && m < s[0]) return { open: false, t: 'Cerrado · abre hoy ' + OPEN_TXT[d] };
    let n = (d + 1) % 7, k = 1;
    while (!SCHED[n]) { n = (n + 1) % 7; k++; }
    return { open: false, t: 'Cerrado · abre ' + (k === 1 ? 'mañana ' : 'el lunes ') + OPEN_TXT[n] };
  }
  function paintStatus() {
    const st = statusText();
    $$('[data-status]').forEach((el) => {
      el.classList.toggle('is-open', st.open);
      $('span', el).textContent = st.t;
    });
    const day = mxNow().d;
    $$('.hours__row').forEach((r) => r.classList.toggle('today', r.dataset.days.split(',').map(Number).indexOf(day) > -1));
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  /* ======================================================================
     Cargador (≤ 2.3 s)
     ====================================================================== */
  const loader = $('#loader');
  let ready = false;
  function startPage() {
    if (ready) return;
    ready = true;
    $$('[data-hold]').forEach((el) => revealEl(el));
    heroIntro();
  }
  (function runLoader() {
    if (!loader) { startPage(); return; }
    const num = $('#loaderNum'), txt = $('#loaderTxt');
    const t0 = performance.now();
    const DUR = 2000;
    function tick(now) {
      const p = clamp((now - t0) / DUR, 0, 1);
      if (num) num.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(tick);
      else if (txt) txt.textContent = 'LISTO';
    }
    requestAnimationFrame(tick);
    setTimeout(() => loader.classList.add('dark'), 1750);
    setTimeout(() => { loader.classList.add('open'); startPage(); }, 1950);
    setTimeout(() => { loader.classList.add('done'); }, 2300);
  })();

  function heroIntro() {
    if (!window.anime || reduce) return;
    try {
      const A = window.anime;
      A.set(['.chip', '.hud'], { opacity: 0 });
      A({ targets: '.chip', opacity: [0, 1], duration: 900, delay: A.stagger(120, { start: 900 }), easing: 'easeOutExpo' });
      A({ targets: '.hud', opacity: [0, 1], translateX: [20, 0], duration: 900, delay: A.stagger(200, { start: 1700 }), easing: 'easeOutExpo' });
      A({ targets: '.dims svg path', strokeDashoffset: [A.setDashoffset, 0], duration: 1600, easing: 'easeInOutSine' });
    } catch (e) { /* respaldo: todo visible */ }
  }

  /* ======================================================================
     Split de palabras + reveal con respaldo por geometría
     ====================================================================== */
  function splitWords(el) {
    let k = 0;
    (function walk(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.textContent = p; i.style.setProperty('--k', k++);
            w.appendChild(i); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(el);
  }
  $$('.split').forEach(splitWords);

  const revealables = $$('[data-reveal], .split.manual');
  revealables.forEach((el) => { if (el.dataset.delay) el.style.setProperty('--d', el.dataset.delay); });
  function revealEl(el) { el.classList.add('in'); }
  function inView(el, margin) {
    const r = el.getBoundingClientRect();
    return r.top < vh() * (1 - (margin || 0.08)) && r.bottom > 0 && r.width + r.height > 0;
  }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting && !en.target.hasAttribute('data-hold') && !en.target.classList.contains('manual')) {
          revealEl(en.target); io.unobserve(en.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    revealables.forEach((el) => { if (!el.classList.contains('manual')) io.observe(el); });
  }
  function geoReveal() {
    revealables.forEach((el) => {
      if (el.classList.contains('in') || el.classList.contains('manual')) return;
      if (el.hasAttribute('data-hold') && !ready) return;
      if (inView(el)) revealEl(el);
    });
  }
  let geoQueued = false;
  function queueGeo() { if (geoQueued) return; geoQueued = true; requestAnimationFrame(() => { geoQueued = false; geoReveal(); }); }
  window.addEventListener('scroll', queueGeo, { passive: true });
  window.addEventListener('resize', queueGeo);
  window.addEventListener('load', () => setTimeout(geoReveal, 2000));
  setTimeout(geoReveal, 2600);
  setTimeout(geoReveal, 4200);

  /* ======================================================================
     Menú móvil
     ====================================================================== */
  const burger = $('#burger'), menu = $('#menu'), hdr = $('#hdr');
  function closeMenu() {
    if (!menu || !menu.classList.contains('open')) return;
    menu.classList.remove('open'); root.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-label', 'Abrir menú');
    if (lenis) lenis.start();
  }
  if (burger) burger.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    if (!open) { closeMenu(); return; }
    menu.classList.add('open'); root.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-label', 'Cerrar menú');
    if (lenis) lenis.stop();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ======================================================================
     Riel de índice
     ====================================================================== */
  const SECS = [
    ['inicio', '01'], ['estudio', '02'], ['servicios', '03'], ['render', '04'], ['casa-maflor', '05'], ['proceso', '06'],
    ['tecnologia', '07'], ['sala', '08'], ['arquitecto', '09'], ['redes', '10'], ['ubicacion', '11'], ['preguntas', '12'], ['contacto', '13']
  ];
  const rail = $('#rail');
  if (rail) {
    SECS.forEach(([id, n]) => {
      const a = document.createElement('a');
      a.href = '#' + id; a.dataset.id = id; a.setAttribute('aria-label', 'Ir a la sección ' + n);
      a.innerHTML = '<span>' + n + '</span>';
      rail.appendChild(a);
    });
  }
  const secEls = SECS.map(([id]) => document.getElementById(id));

  /* ======================================================================
     Cursor
     ====================================================================== */
  if (fine) {
    const cur = $('#cursor');
    let mx = -100, my = -100, rx = -100, ry = -100;
    const dot = $('.cursor__dot', cur), ring = $('.cursor__ring', cur), lab = $('b', ring);
    window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest && e.target.closest('[data-cursor]');
      if (t) { cur.classList.add('big'); lab.textContent = t.dataset.cursor; }
      else if (e.target.closest && e.target.closest('a,button,summary,input,select,textarea')) { cur.classList.add('big'); lab.textContent = ''; }
      else cur.classList.remove('big');
    });
    (function loop() {
      rx = lerp(rx, mx, .18); ry = lerp(ry, my, .18);
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      ring.style.translate = rx + 'px ' + ry + 'px';
      requestAnimationFrame(loop);
    })();
  }

  /* ======================================================================
     Canvas de nodos (hero y contacto)
     ====================================================================== */
  function initNodes(canvas, opt) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), pts = [], visible = true;
    const mouse = { x: -999, y: -999 };
    function size() {
      const r = canvas.getBoundingClientRect(); W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = vw() >= 1024 ? opt.desk : opt.mob;
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, c: Math.random() < .5 ? '110,31,62' : '43,43,48' }));
    }
    size();
    window.addEventListener('resize', size);
    if (opt.mouse) canvas.parentElement.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);
    function draw() {
      requestAnimationFrame(draw);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
          const dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
          if (opt.mouse && d < 220 && d > 1) { p.x += dx / d * .35; p.y += dy / d * .35; }
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 6.283); ctx.fillStyle = 'rgba(' + (opt.light || p.c) + ',.3)'; ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) { ctx.strokeStyle = 'rgba(' + (opt.light || p.c) + ',' + (.16 * (1 - d / 120)) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
    }
    draw();
  }
  initNodes($('#nodes'), { mob: 28, desk: 60, mouse: true });
  initNodes($('#nodes2'), { mob: 18, desk: 30, mouse: false, light: '232,164,92' });

  /* ======================================================================
     Planos de las losas de la torre
     ====================================================================== */
  const PLANS = [
    ['M10 10H90V90H10Z', 'M10 50H44M56 50H90', 'M50 10V36M50 50V90', 'M44 50A12 12 0 0 1 56 38'],
    ['M10 10H90V90H10Z', 'M10 40H60V90', 'M60 40V10', 'M60 66H90', 'M30 40A10 10 0 0 0 40 50'],
    ['M10 10H90V90H10Z', 'M36 10V60H10', 'M36 60H66V90', 'M66 36H90', 'M66 36V60', 'M36 34A10 10 0 0 1 46 44']
  ];
  $$('.slab').forEach((slab, idx) => {
    const holder = $('.plan', slab); if (!holder) return;
    const paths = PLANS[idx % 3].map((d, n) => '<path pathLength="1" style="--n:' + n + '" d="' + d + '"/>').join('');
    const grid = '<path class="thin" pathLength="1" d="M10 25H90M10 75H90M25 10V90M75 10V90"/>';
    holder.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true" style="--i:' + (slab.style.getPropertyValue('--i') || idx) + '">' + grid + paths + '</svg>';
    holder.style.setProperty('--i', idx);
  });

  /* ======================================================================
     Marquesina
     ====================================================================== */
  const marqTrack = $('#marqTrack');
  let marqX = 0, marqW = 0;
  if (marqTrack && !reduce) {
    root.classList.add('js-marq');
    marqW = marqTrack.firstElementChild.getBoundingClientRect().width;
    window.addEventListener('resize', () => { marqW = marqTrack.firstElementChild.getBoundingClientRect().width; });
  }

  /* ======================================================================
     Manifiesto: scrub por palabra
     ====================================================================== */
  const manifest = $('#manifest');
  let mWords = [];
  if (manifest) {
    (function wrap(node) {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span'); s.className = 'sw'; s.textContent = p; frag.appendChild(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) wrap(n);
      });
    })(manifest);
    mWords = $$('.sw', manifest);
    if (!reduce) mWords.forEach((w) => { w.style.opacity = .14; });
  }

  /* ======================================================================
     Servicios: dos puertas
     ====================================================================== */
  const doors = $('#doors');
  if (doors) {
    const ds = $$('.door', doors);
    let user = false, timer = null, cur = 0;
    function open(i, byUser) {
      cur = i;
      ds.forEach((d, k) => {
        const on = k === i;
        d.classList.toggle('is-open', on);
        $('.door__head', d).setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      if (byUser) { user = true; doors.classList.remove('auto'); clearInterval(timer); }
      else { doors.classList.remove('auto'); void doors.offsetWidth; doors.classList.add('auto'); }
    }
    ds.forEach((d, i) => {
      $('.door__head', d).addEventListener('click', () => open(i, true));
      d.addEventListener('pointerenter', () => { if (vw() >= 1024 && fine) open(i, true); });
      d.addEventListener('focusin', () => { if (!d.classList.contains('is-open')) open(i, true); });
    });
    doors.classList.add('auto');
    timer = setInterval(() => {
      if (user || reduce) return;
      const r = doors.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh()) return;
      open((cur + 1) % ds.length, false);
    }, 6000);
  }

  /* ======================================================================
     Render: scrub de la imagen que se abre
     ====================================================================== */
  const renderSec = $('#render'), renderTitle = $('#h-render');
  function setRender() {
    if (!renderSec) return;
    if (reduce) { renderSec.style.setProperty('--e', 1); renderSec.style.setProperty('--t', 1); renderTitle.classList.add('in'); return; }
    const r = renderSec.getBoundingClientRect();
    const p = clamp(-r.top / (r.height - vh()), 0, 1);
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    const e = ease(clamp(p / .7, 0, 1));
    const t = clamp((p - .55) / .35, 0, 1);
    renderSec.style.setProperty('--e', e.toFixed(4));
    renderSec.style.setProperty('--t', t.toFixed(4));
    renderSec.style.setProperty('--sc', (1.18 - .18 * e).toFixed(4));
    renderSec.style.setProperty('--gx', ((.5 - p) * vw() * .5).toFixed(1) + 'px');
    const shade = $('.render__shade', renderSec); if (shade) shade.style.opacity = (.55 + .45 * e).toFixed(3);
    if (t > .12) renderTitle.classList.add('in'); else renderTitle.classList.remove('in');
  }
  if (renderTitle && reduce) renderTitle.classList.add('in');
  // sin JS o fallo: --e y --t = 1 por CSS (imagen completa y texto visibles)

  /* ======================================================================
     Comparador Casa MaFlor
     ====================================================================== */
  const cmp = $('#cmp'), cmpRange = $('#cmpRange');
  let cmpAuto = !reduce;
  function setX(v) { cmp.style.setProperty('--x', v.toFixed(2) + '%'); cmpRange.value = Math.round(v); }
  if (cmp) {
    const t0 = performance.now();
    const KEY = [50, 82, 18, 50], ease = (t) => -(Math.cos(Math.PI * t) - 1) / 2;
    (function demo(now) {
      if (!cmpAuto) return;
      const ph = ((now - t0) % 8000) / 8000 * 3, i = Math.floor(ph), f = ease(ph - i);
      setX(lerp(KEY[i], KEY[i + 1], f));
      requestAnimationFrame(demo);
    })(t0);
    let drag = false;
    const fromEvent = (e) => { const r = cmp.getBoundingClientRect(); setX(clamp((e.clientX - r.left) / r.width * 100, 0, 100)); };
    cmp.addEventListener('pointerdown', (e) => { cmpAuto = false; drag = true; cmp.setPointerCapture(e.pointerId); fromEvent(e); });
    cmp.addEventListener('pointermove', (e) => { if (drag) fromEvent(e); });
    const end = () => { drag = false; };
    cmp.addEventListener('pointerup', end); cmp.addEventListener('pointercancel', end);
    cmpRange.addEventListener('input', () => { cmpAuto = false; cmp.style.setProperty('--x', cmpRange.value + '%'); });
  }

  /* ======================================================================
     Proceso: carril horizontal
     ====================================================================== */
  const proc = $('#proceso'), procRail = $('#procRail'), procTrack = $('#procTrack'), procNum = $('#procNum');
  const ticks = $$('#procTicks i'), cards = $$('.pcard');
  let hs = false, procDirty = true;
  function setProcMode() {
    const want = vw() >= 1024 && !reduce;
    if (want === hs) { sizeProc(); return; }
    hs = want;
    proc.classList.toggle('hs', hs);
    if (!hs) procTrack.style.transform = '';
    sizeProc();
  }
  function sizeProc() {
    if (!hs) { proc.style.height = ''; return; }
    const track = procTrack.scrollWidth, extra = Math.max(0, track - vw());
    proc.style.height = (vh() + extra + 120) + 'px';
  }
  function setProcIdx(i) {
    i = clamp(i, 0, 4);
    procNum.textContent = String(i + 1).padStart(2, '0');
    ticks.forEach((t, k) => t.classList.toggle('on', k <= i));
  }
  function setProc() {
    const r = proc.getBoundingClientRect();
    if (hs) {
      const extra = Math.max(0, procTrack.scrollWidth - vw());
      const p = clamp(-r.top / Math.max(1, r.height - vh()), 0, 1);
      procTrack.style.transform = 'translate3d(' + (-p * extra).toFixed(1) + 'px,0,0)';
      setProcIdx(Math.round(p * 4.2));
    } else {
      const first = cards[0], w = first.getBoundingClientRect().width + 16;
      setProcIdx(Math.round(procRail.scrollLeft / w));
    }
    if (r.bottom > -200 && r.top < vh() + 200) {
      cards.forEach((c) => {
        const b = c.getBoundingClientRect();
        c.style.setProperty('--px', ((b.left + b.width / 2 - vw() / 2) * -.07).toFixed(1) + 'px');
      });
    }
  }
  if (proc) {
    setProcMode(); setProcIdx(0);
    window.addEventListener('resize', () => { setProcMode(); procDirty = true; });
    procRail.addEventListener('scroll', () => { procDirty = true; }, { passive: true });
  }

  /* ======================================================================
     Radiografía: hotspots + checklist
     ====================================================================== */
  $$('.hot').forEach((h) => {
    const b = $('.hot__b', h);
    b.addEventListener('click', (e) => { e.stopPropagation(); const was = h.classList.contains('open'); $$('.hot.open').forEach((x) => x.classList.remove('open')); if (!was) h.classList.add('open'); });
  });
  document.addEventListener('click', () => $$('.hot.open').forEach((x) => x.classList.remove('open')));
  const chk = $$('.chk'), segs = $$('#meter i'), meter = $('#meter'), meterTxt = $('#meterTxt'), diagCta = $('#diagCta');
  function updateMeter() {
    const on = chk.filter((c) => c.getAttribute('aria-pressed') === 'true');
    const n = on.length;
    segs.forEach((s, i) => s.classList.toggle('on', i < n));
    meter.classList.toggle('lo', n > 0 && n < 3); meter.classList.toggle('hi', n >= 3);
    meterTxt.textContent = n === 0 ? 'Todo en orden… por ahora' : n < 3 ? 'Vale la pena una revisión preventiva' : 'Conviene revisarlo pronto';
    if (WHATSAPP_NUMBER && diagCta) {
      const señales = on.map((c) => c.textContent.trim().toLowerCase());
      const msg = 'Hola Studio INAR, quiero que revisen mi equipo.' + (n ? ' Señales que noto: ' + señales.join(', ') + '.' : '');
      diagCta.href = waUrl(msg);
    }
  }
  chk.forEach((c) => c.addEventListener('click', () => { c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); updateMeter(); }));
  updateMeter();
  const diagFloat = $('.diag__float'), diagSec = $('#tecnologia');

  /* ======================================================================
     Sala de control: relojes, monitores, red
     ====================================================================== */
  const clocks = $$('.clock');
  function tickClock() {
    const d = new Date(), s = [d.getHours(), d.getMinutes(), d.getSeconds()].map((v) => String(v).padStart(2, '0')).join(':');
    clocks.forEach((c) => { c.textContent = s; });
  }
  tickClock(); setInterval(tickClock, 1000);
  const mons = $$('.mon');
  let monI = 0, monBusy = false;
  function cycleMon() {
    if (monBusy || reduce) return;
    const m = mons[monI % mons.length]; monI++;
    const st = $('.mon__st', m); monBusy = true;
    m.classList.add('lost'); st.textContent = 'SIN SEÑAL';
    setTimeout(() => { st.textContent = 'RECONECTANDO…'; }, 1800);
    setTimeout(() => { m.classList.remove('lost'); m.classList.add('flash'); st.textContent = 'EN LÍNEA'; }, 3600);
    setTimeout(() => { m.classList.remove('flash'); monBusy = false; }, 4400);
  }
  if (mons.length) setInterval(cycleMon, 9000);

  (function topology() {
    const canvas = $('#net'); if (!canvas) return;
    const ctx = canvas.getContext('2d'), msg = $('#netMsg');
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), visible = true, nodes = [], edges = [], packets = [], flashIdx = -1, flashT = 0;
    const LABELS = ['PC', 'CAM', 'LAPTOP', 'CAM', 'PC', 'LAPTOP'];
    function size() {
      const r = canvas.getBoundingClientRect(); W = r.width; H = r.height;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cx = W / 2, cy = H / 2, rx = W * .36, ry = H * .34;
      nodes = LABELS.map((l, i) => { const a = i / LABELS.length * 6.283 - 1.2; return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, l }; });
      edges = nodes.map((n, i) => ({ a: { x: cx, y: cy }, b: n, i }));
    }
    size(); window.addEventListener('resize', size);
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { visible = e[0].isIntersecting; }).observe(canvas);
    for (let i = 0; i < 10; i++) packets.push({ e: i % 6, t: Math.random(), s: .003 + Math.random() * .004, dir: i % 2 ? 1 : -1 });
    function flash() {
      flashIdx = Math.floor(Math.random() * 6); flashT = performance.now();
      setTimeout(() => { if (msg) { msg.classList.add('show'); setTimeout(() => msg.classList.remove('show'), 1800); } }, 1500);
    }
    if (!reduce) setInterval(flash, 7000);
    function node(x, y, label, r, col) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = '#121116'; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.stroke();
      if (label) { ctx.fillStyle = '#A79FA6'; ctx.font = '500 9px "JetBrains Mono", monospace'; ctx.textAlign = 'center'; ctx.fillText(label, x, y + r + 13); }
    }
    function draw(now) {
      requestAnimationFrame(draw);
      if (!visible) return;
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;
      edges.forEach((e, i) => {
        let col = 'rgba(232,164,92,.45)';
        if (i === flashIdx) {
          const dt = now - flashT;
          if (dt < 1500) col = (Math.floor(dt / 150) % 2) ? 'rgba(184,52,107,.95)' : 'rgba(184,52,107,.3)';
          else if (dt < 3000) col = 'rgba(232,164,92,.95)';
        }
        ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(e.b.x, e.b.y); ctx.stroke();
      });
      packets.forEach((p) => {
        if (!reduce) { p.t += p.s * p.dir; if (p.t > 1) p.t = 0; if (p.t < 0) p.t = 1; }
        const e = edges[p.e], x = lerp(cx, e.b.x, p.t), y = lerp(cy, e.b.y, p.t);
        ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 6.283); ctx.fillStyle = '#E8A45C'; ctx.shadowColor = '#E8A45C'; ctx.shadowBlur = 8; ctx.fill(); ctx.shadowBlur = 0;
      });
      nodes.forEach((n) => node(n.x, n.y, n.l, 13, 'rgba(237,232,228,.7)'));
      const pulse = 22 + Math.sin(now / 400) * 2;
      ctx.beginPath(); ctx.arc(cx, cy, pulse + 8, 0, 6.283); ctx.strokeStyle = 'rgba(232,164,92,.25)'; ctx.stroke();
      node(cx, cy, 'ROUTER', 22, '#E8A45C');
    }
    requestAnimationFrame(draw);
  })();

  /* ======================================================================
     Redes: inclinación 3D + iluminación en secuencia
     ====================================================================== */
  const socCards = $$('#soc .card');
  socCards.forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      if (!fine) return;
      const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
      c.style.setProperty('--mx', (x * 100) + '%'); c.style.setProperty('--my', (y * 100) + '%');
    });
    c.addEventListener('pointerleave', () => { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });
  if (socCards.length && !reduce) {
    let li = 0;
    setInterval(() => { socCards.forEach((c, i) => c.classList.toggle('lit', i === li)); li = (li + 1) % socCards.length; }, 2500);
  }

  /* ======================================================================
     FAQ animado
     ====================================================================== */
  $$('.faq details').forEach((d) => {
    const sum = $('summary', d);
    sum.addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        d.classList.add('closing');
        setTimeout(() => { d.open = false; d.classList.remove('closing'); }, 460);
      } else {
        d.classList.add('pre'); d.open = true; void d.offsetWidth;
        requestAnimationFrame(() => d.classList.remove('pre'));
      }
    });
  });

  /* ======================================================================
     Formulario → WhatsApp
     ====================================================================== */
  const form = $('#form');
  if (form) {
    const nombre = $('#f-nombre'), err = $('#f-nombre-e'), btn = $('#formBtn'), note = $('#formNote');
    nombre.addEventListener('input', () => { nombre.removeAttribute('aria-invalid'); err.textContent = ''; });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) { note.textContent = 'Por ahora escríbenos en el horario indicado o visítanos en el estudio.'; return; }
      if (!nombre.value.trim()) {
        nombre.setAttribute('aria-invalid', 'true'); err.textContent = 'Cuéntanos tu nombre para poder saludarte.'; nombre.focus(); return;
      }
      const serv = $('#f-serv').value, m = $('#f-msg').value.trim();
      const text = 'Hola, soy ' + nombre.value.trim() + '. Me interesa: ' + serv + '.' + (m ? ' ' + m : '');
      const label = $('span', btn), old = label.textContent;
      label.textContent = 'Abriendo WhatsApp…'; btn.disabled = true;
      window.open(waUrl(text), '_blank', 'noopener');
      setTimeout(() => { label.textContent = old; btn.disabled = false; note.textContent = '¡Listo! Si no se abrió WhatsApp, vuelve a intentarlo.'; }, 2200);
    });
  }

  /* ======================================================================
     Botón flotante de WhatsApp
     ====================================================================== */
  const bubble = $('#waBubble');
  if (bubble && WHATSAPP_NUMBER) {
    setTimeout(() => { bubble.classList.add('show'); setTimeout(() => bubble.classList.remove('show'), 6000); }, 6000);
  }

  /* ======================================================================
     Torre axonométrica + bucle maestro (scroll scrub)
     ====================================================================== */
  const hero = $('#inicio'), stack = $('#stack'), progress = $('#progress'), wordmark = $('#wordmark'), foot = $('#foot');
  let tiltX = 0, tiltY = 0, tx = 0, ty = 0;
  window.addEventListener('pointermove', (e) => {
    if (!fine) return;
    tx = (e.clientX / vw() - .5) * 16; ty = (e.clientY / vh() - .5) * 16;
  }, { passive: true });

  let lastY = -1, lastT = performance.now(), vel = 0, curSec = -1;
  function scrollDriven() {
    const y = window.scrollY;
    const maxY = document.documentElement.scrollHeight - vh();
    progress.style.transform = 'scaleX(' + (maxY > 0 ? clamp(y / maxY, 0, 1) : 0).toFixed(4) + ')';
    hdr.classList.toggle('scrolled', y > 80);

    // sección bajo el header: tono + riel
    let idx = 0;
    for (let i = 0; i < secEls.length; i++) {
      const el = secEls[i]; if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= vh() * .4) idx = i;
      if (r.top <= 40 && r.bottom > 40) { hdr.dataset.tone = el.dataset.tone === 'vino' ? 'dark' : (el.dataset.tone || 'light'); if (rail) rail.dataset.tone = el.dataset.tone || 'light'; }
    }
    if (foot) { const fr = foot.getBoundingClientRect(); if (fr.top <= 40) { hdr.dataset.tone = 'dark'; if (rail) rail.dataset.tone = 'dark'; } }
    if (root.classList.contains('menu-open')) hdr.dataset.tone = 'dark';
    if (idx !== curSec && rail) { curSec = idx; $$('a', rail).forEach((a, i) => a.classList.toggle('on', i === idx)); }

    // manifiesto
    if (manifest && !reduce && mWords.length) {
      const r = manifest.getBoundingClientRect();
      const p = clamp((vh() * .85 - r.top) / (r.height + vh() * .35), 0, 1);
      const n = mWords.length;
      mWords.forEach((w, i) => {
        const o = clamp((p * 1.15 * n - i) / 3, 0, 1);
        w.style.opacity = (.14 + .86 * o).toFixed(3);
      });
    }
    setRender();
    if (proc) setProc();
    // wordmark
    if (wordmark && foot) {
      const r = foot.getBoundingClientRect();
      wordmark.style.setProperty('--p', reduce ? 1 : clamp((vh() - r.top) / (vh() * .7), 0, 1).toFixed(3));
    }
    // laptop flotante (móvil)
    if (diagFloat && diagSec) { const r = diagSec.getBoundingClientRect(); diagFloat.style.setProperty('--fy', ((vh() / 2 - (r.top + r.height / 2)) * .12).toFixed(1) + 'px'); }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const y = window.scrollY;
    const dt = Math.max(1, now - lastT); lastT = now;
    vel = lerp(vel, Math.abs(y - (lastY < 0 ? y : lastY)) / dt * 16, .1);
    if (y !== lastY || procDirty) { scrollDriven(); procDirty = false; }
    lastY = y;

    // marquesina
    if (marqTrack && marqW && !reduce) {
      marqX -= (.55 + vel * .35);
      if (-marqX >= marqW) marqX += marqW;
      marqTrack.style.transform = 'translate3d(' + marqX.toFixed(2) + 'px,0,0)';
    }
    // torre
    if (stack && hero) {
      const hr = hero.getBoundingClientRect();
      if (hr.bottom > -50) {
        const p = clamp(-hr.top / Math.max(1, hr.height), 0, 1);
        let gap, rz;
        if (reduce) { gap = 46; rz = 0; }
        else {
          gap = 34 + 14 * Math.sin(now / 1100) + 70 * p;
          rz = 7 * Math.sin(now / 12000 * 6.283);
          tiltX = lerp(tiltX, tx, .06); tiltY = lerp(tiltY, ty, .06);
        }
        stack.style.setProperty('--gap', gap.toFixed(2) + 'px');
        const compact = vw() >= 1024 ? '-34%' : '-30%';
        stack.style.transform = 'translate(-50%,' + compact + ') rotateX(' + (62 - tiltY).toFixed(2) + 'deg) rotateZ(' + (-40 + rz + tiltX).toFixed(2) + 'deg)';
      }
    }
  }
  requestAnimationFrame(frame);
  scrollDriven();
  window.addEventListener('resize', () => { lastY = -1; });
  window.addEventListener('load', () => { sizeProc && proc && sizeProc(); lastY = -1; });
})();
