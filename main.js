/* ============================================================
   NEPOFIT PERFORMANCE — v3D
   Interações: preloader, cursor, scroll, tilt, marquee, lightbox…
   ============================================================ */
(function () {
  'use strict';

  const $  = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const finePointer = matchMedia('(pointer:fine)').matches;
  const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- MODO ESTÁTICO (?still) — útil para screenshots/preview ---------- */
  const still = location.search.indexOf('still') !== -1;
  if (still) {
    const s = document.createElement('style');
    s.textContent = '*,*:before,*:after{transition:none!important;animation:none!important}';
    document.head.appendChild(s);
  }

  /* ---------- PRELOADER ---------- */
  const loader = $('#loader'), pct = $('#loaderPct'), bar = $('.bar i');
  if (still) {
    loader.classList.add('off');
    document.body.classList.add('loaded');
    pct.textContent = '100%'; bar.style.width = '100%';
  } else {
  let prog = 0;
  const loadTick = setInterval(() => {
    prog = Math.min(100, prog + Math.random() * 22 + 8);
    pct.textContent = Math.floor(prog) + '%';
    bar.style.width = prog + '%';
    if (prog >= 100) {
      clearInterval(loadTick);
      setTimeout(() => {
        loader.classList.add('off');
        document.body.classList.add('loaded');
      }, 250);
    }
  }, 130);
  }

  /* ---------- BARRA DE PROGRESSO + NAV ---------- */
  const progress = $('#progress'), nav = $('#nav');
  let scrollY = window.scrollY, scrollVel = 0, lastScroll = scrollY;

  /* ---------- MARQUEE DINÂMICO (velocidade reage ao scroll) ---------- */
  const mqTrack = $('#mqTrack');
  let mqX = 0, mqW = 0;
  function measureMq() { if (mqTrack) { const sp = mqTrack.querySelector('span'); mqW = sp ? sp.offsetWidth : 0; } }
  measureMq(); addEventListener('resize', measureMq);

  /* ---------- PARALLAX GERAL ---------- */
  const parEls = $$('[data-par]');
  const parBg  = $$('[data-par-bg]');

  function onScrollFrame() {
    scrollY = window.scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    nav.classList.toggle('scrolled', scrollY > 30);

    // parallax simples por elemento
    parEls.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      el.style.translate = '0 ' + ((r.top - innerHeight / 2) * -parseFloat(el.dataset.par)).toFixed(1) + 'px';
    });
    // parallax de background (foto "sobre")
    parBg.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const p = 30 + ((r.top + r.height / 2 - innerHeight / 2) / innerHeight) * parseFloat(el.dataset.parBg);
      el.style.backgroundPosition = 'center ' + p.toFixed(1) + '%';
    });

    scrollVel = scrollY - lastScroll; lastScroll = scrollY;
  }
  addEventListener('scroll', onScrollFrame, { passive: true });
  onScrollFrame();

  /* ---------- LOOP: MARQUEE ---------- */
  let lastT = performance.now();
  (function mqLoop(t) {
    const dt = Math.min((t - lastT) / 1000, 0.05); lastT = t;
    if (mqTrack && mqW && !reduced) {
      const speed = 70 + Math.min(Math.abs(scrollVel) * 14, 420); // acelera com o scroll
      mqX -= speed * dt;
      if (mqX <= -mqW) mqX += mqW;
      mqTrack.style.transform = 'translateX(' + mqX + 'px)';
      scrollVel *= 0.9;
    }
    requestAnimationFrame(mqLoop);
  })(lastT);

  /* ---------- STATUS ABERTO/FECHADO + RELÓGIO ---------- */
  const pill = $('.pill'), openPill = $('#openPill');
  function updateStatus() {
    const n = new Date(), d = n.getDay(), h = n.getHours() + n.getMinutes() / 60;
    let o = (d >= 1 && d <= 5) ? ((h >= 5 && h < 12) || (h >= 14 && h < 22)) : (d === 6 ? (h >= 7 && h < 12) : false);
    const hora = n.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    openPill.textContent = o
      ? 'ABERTO AGORA • ' + hora + ' • VEM TREINAR'
      : 'FECHADO AGORA • ' + hora + ' • CHAME NO WHATSAPP';
    pill.classList.toggle('closed', !o);
  }
  updateStatus(); setInterval(updateStatus, 30000);

  /* ---------- SPLIT TEXT (reveal de palavras nos títulos) ---------- */
  $$('[data-split]').forEach(el => {
    let i = 0;
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(tok => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(' ')); return; }
            const s = document.createElement('span');
            s.className = 'sw'; s.style.setProperty('--i', i++);
            s.textContent = tok;
            frag.appendChild(s);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    walk(el);
  });

  /* ---------- REVEAL ON SCROLL ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  $$('.reveal, [data-split]').forEach(el => io.observe(el));

  /* ---------- CONTADORES ---------- */
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    co.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1600;
    (function step(t) {
      const p = Math.min((t - t0) / dur, 1);
      const ease = 1 - Math.pow(2, -10 * p); // easeOutExpo
      el.textContent = Math.floor(ease * end).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(step); else el.textContent = end.toLocaleString('pt-BR');
    })(t0);
  }), { threshold: 0.5 });
  $$('[data-count]').forEach(el => co.observe(el));

  /* ---------- TILT 3D + BRILHO SEGUE O MOUSE ---------- */
  if (finePointer && !reduced) {
    $$('[data-tilt]').forEach(el => {
      const max = el.classList.contains('plan') ? 7 : 10;
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = 'perspective(900px) rotateY(' + (x * max) + 'deg) rotateX(' + (-y * max) + 'deg) translateY(-6px)';
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
    $$('[data-shine]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        el.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });

    /* HERO: parallax 3D do cartão e dos cards flutuantes */
    const hero = $('.hero'), hm = $('#hvMain'), fcards = $$('.fcard'), orbs = $$('.orb');
    hero.addEventListener('mousemove', e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      hm.style.transform = 'rotateY(' + (x * 10) + 'deg) rotateX(' + (-y * 8) + 'deg)';
      fcards.forEach((f, i) => { f.style.translate = (x * (14 + i * 6)) + 'px ' + (y * (10 + i * 6)) + 'px'; });
      orbs.forEach((o, i) => { o.style.translate = (x * (30 + i * 20)) + 'px ' + (y * (20 + i * 14)) + 'px'; });
    });
    hero.addEventListener('mouseleave', () => { hm.style.transform = ''; fcards.forEach(f => f.style.translate = ''); });

    /* BOTÕES MAGNÉTICOS */
    $$('[data-mag]').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * 0.16 + 'px,' + (e.clientY - r.top - r.height / 2) * 0.24 + 'px)';
      });
      b.addEventListener('mouseleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- CURSOR CUSTOMIZADO ---------- */
  if (finePointer && !reduced) {
    const dot = $('#cDot'), ring = $('#cRing'), label = $('#cLabel');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, cursorOn = false;
    document.body.classList.add('cursor-on');
    addEventListener('mousemove', e => {
      if (!cursorOn) { cursorOn = true; dot.style.opacity = ring.style.opacity = 1; }
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
      const t = e.target.closest('a,button,[data-lb],.fq');
      ring.classList.toggle('big', !!t);
      label.textContent = t && t.hasAttribute('data-lb') ? 'VER' : '';
    }, { passive: true });
    (function ringLoop() {
      rx = lerp(rx, mx, 0.16); ry = lerp(ry, my, 0.16);
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      requestAnimationFrame(ringLoop);
    })();
  }

  /* ---------- MENU MOBILE ---------- */
  const burger = $('#burger'), links = $('#links');
  burger.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('#links a').forEach(a => a.addEventListener('click', () => {
    links.classList.remove('open'); burger.classList.remove('open');
  }));

  /* ---------- LINK ATIVO NA NAV ---------- */
  const navMap = {};
  $$('#links a[href^="#"]').forEach(a => { navMap[a.getAttribute('href').slice(1)] = a; });
  const so = new IntersectionObserver(es => es.forEach(e => {
    const a = navMap[e.target.id];
    if (!a) return;
    if (e.isIntersecting) {
      $$('#links a').forEach(x => x.classList.remove('active'));
      a.classList.add('active');
    }
  }), { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(navMap).forEach(id => { const s = document.getElementById(id); if (s) so.observe(s); });

  /* ---------- FAQ ---------- */
  $$('.fq').forEach(b => b.addEventListener('click', () => {
    const item = b.parentElement, body = $('.fa', item);
    const isOpen = item.classList.contains('open');
    $$('.fi').forEach(x => { x.classList.remove('open'); $('.fa', x).style.maxHeight = '0px'; });
    if (!isOpen) { item.classList.add('open'); body.style.maxHeight = body.scrollHeight + 'px'; }
  }));

  /* ---------- LIGHTBOX DA GALERIA ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCount = $('#lbCount');
  const shots = $$('[data-lb]');
  let idx = 0;
  function showLb(i) {
    idx = (i + shots.length) % shots.length;
    lbImg.src = shots[idx].src.replace('w=700', 'w=1600');
    lbImg.alt = shots[idx].alt;
    lbCount.textContent = (idx + 1) + ' / ' + shots.length;
  }
  shots.forEach((img, i) => img.addEventListener('click', () => {
    showLb(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }));
  function closeLb() {
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', e => { e.stopPropagation(); showLb(idx - 1); });
  $('#lbNext').addEventListener('click', e => { e.stopPropagation(); showLb(idx + 1); });
  lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') showLb(idx - 1);
    if (e.key === 'ArrowRight') showLb(idx + 1);
  });

  /* ---------- DESTAQUE NO CLIQUE DO HALTER 3D ---------- */
  // A cena 3D (scene3d.js) escuta este evento para animar o "levantamento"
  window.nepoPulse = () => {
    document.querySelectorAll('.stat b').forEach(el => {
      el.style.transition = 'transform .18s'; el.style.transform = 'scale(1.18)';
      setTimeout(() => { el.style.transform = ''; }, 220);
    });
  };
})();
