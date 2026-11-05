/* =========================================================
   NEPOFIT PERFORMANCE — app.js
   Cena 3D (three.js) + interações da landing page
   Estúdio Rick Digital · 2026
   ========================================================= */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduzMov = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =======================================================
     1. CABEÇALHO + MENU MOBILE
     ======================================================= */
  var topo = $('#topo');
  var burger = $('#burger');
  var nav = $('#nav');

  function aoRolar() {
    if (topo) topo.classList.toggle('rolo', window.scrollY > 24);
  }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  function fecharMenu() {
    if (!nav) return;
    nav.classList.remove('aberto');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-aberto');
  }
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var aberto = nav.classList.toggle('aberto');
      burger.setAttribute('aria-expanded', aberto ? 'true' : 'false');
      document.body.classList.toggle('menu-aberto', aberto);
    });
    $$('#nav a').forEach(function (a) { a.addEventListener('click', fecharMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fecharMenu(); });
  }

  /* =======================================================
     2. REVEAL ON SCROLL
     ======================================================= */
  var reveals = $$('.reveal');
  if (reduzMov || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('vis'); });
  } else {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('vis'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 0.07) + 's';
      obs.observe(el);
    });

    // Rede de segurança: se o observer não disparar (aba oculta, frames
    // bloqueados), nada pode ficar invisível para sempre.
    var resgate = setInterval(function () {
      var pendentes = reveals.filter(function (el) { return !el.classList.contains('vis'); });
      if (!pendentes.length) { clearInterval(resgate); return; }
      pendentes.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) el.classList.add('vis');
      });
    }, 700);
    setTimeout(function () {
      clearInterval(resgate);
      reveals.forEach(function (el) { el.classList.add('vis'); });
    }, 25000);
  }

  /* =======================================================
     3. CONTADORES
     ======================================================= */
  function animarContador(el) {
    var alvo = parseFloat(el.dataset.conta || '0');
    var div = parseFloat(el.dataset.div || '1');
    var dec = parseInt(el.dataset.dec || '0', 10);
    var suf = el.dataset.suf || '';
    var dur = 1500;
    var final = fmt(alvo / div, dec) + suf;
    if (reduzMov) { el.textContent = final; return; }

    var t0 = null, pronto = false;
    function fim() { if (!pronto) { pronto = true; el.textContent = final; } }
    function passo(ts) {
      if (pronto) return;
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt((alvo * e) / div, dec) + suf;
      if (p < 1) requestAnimationFrame(passo); else fim();
    }
    requestAnimationFrame(passo);
    setTimeout(fim, dur + 200);
  }
  function fmt(n, dec) {
    return n.toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  // Anima um número até `v`, mas SEMPRE grava o valor final no fim do prazo,
  // mesmo que o navegador não produza frames (aba oculta / rAF bloqueado).
  function animarNumero(el, v, dur) {
    if (reduzMov) { el.textContent = v; return; }
    var de = parseInt(String(el.textContent || '0').replace(/\D/g, ''), 10) || 0;
    var t0 = null, pronto = false;
    function fim() { if (!pronto) { pronto = true; el.textContent = v; } }
    function passo(ts) {
      if (pronto) return;
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      el.textContent = Math.round(de + (v - de) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo); else fim();
    }
    requestAnimationFrame(passo);
    setTimeout(fim, dur + 150);
  }

  var numsWrap = $('#heroNums');
  function iniciarContadores(alvo) {
    $$('[data-conta]', alvo).forEach(function (el) {
      if (el.dataset.feu) return;
      el.dataset.feu = '1';
      animarContador(el);
    });
  }
  if (numsWrap) {
    if (!('IntersectionObserver' in window)) {
      iniciarContadores(numsWrap);
    } else {
      var obsN = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { iniciarContadores(e.target); obsN.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      obsN.observe(numsWrap);

      // Rede de segurança: dispara os contadores mesmo sem frames.
      var resgateN = setInterval(function () {
        var r = numsWrap.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          iniciarContadores(numsWrap);
          clearInterval(resgateN);
        }
      }, 700);
      setTimeout(function () { clearInterval(resgateN); iniciarContadores(numsWrap); }, 8000);
    }
  }

  /* =======================================================
     4. PLANOS — alternância de ciclo
     ======================================================= */
  var DESC = { mensal: 1, trimestral: 0.9, anual: 0.8 };
  var REC = {
    mensal: 'Mensal · cancele quando quiser',
    trimestral: '3 meses pagos · matrícula grátis · economize 10%',
    anual: '12 meses com 2 descontos · matrícula grátis · economize 20%'
  };
  var cicloAtual = 'mensal';

  function pintarPlanos() {
    var fator = DESC[cicloAtual];
    $$('.plano').forEach(function (p) {
      var base = parseFloat(p.dataset.base || '0');
      var v = Math.round(base * fator);
      var alvo = $('.valor', p);
      if (!alvo) return;
      animarNumero(alvo, v, 480);
      var rec = $('[data-rec]', p);
      if (rec) rec.textContent = REC[cicloAtual];
    });
    $$('.ciclo-btn').forEach(function (b) {
      var on = b.dataset.ciclo === cicloAtual;
      b.classList.toggle('ativo', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
  $$('.ciclo-btn').forEach(function (b) {
    b.addEventListener('click', function () { cicloAtual = b.dataset.ciclo; pintarPlanos(); });
  });

  // Ao escolher um plano, o formulário já vem preenchido
  $$('[data-plano]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('#plano');
      if (sel) sel.value = a.dataset.plano;
    });
  });

  /* =======================================================
     5. DEPOIMENTOS — carrossel
     ======================================================= */
  (function carrossel() {
    var trilho = $('#depoTrilho');
    var pontos = $('#depoPontos');
    if (!trilho) return;
    var itens = $$('.depo', trilho);
    var idx = 0, timer = null;

    itens.forEach(function (_, i) {
      var d = document.createElement('i');
      if (i === 0) d.className = 'on';
      d.addEventListener('click', function () { irPara(i); });
      if (pontos) pontos.appendChild(d);
    });

    function largura() {
      var it = itens[0];
      if (!it) return 1;
      var gap = parseFloat(getComputedStyle(trilho).gap) || 20;
      return it.getBoundingClientRect().width + gap;
    }
    function irPara(i) {
      idx = (i + itens.length) % itens.length;
      trilho.scrollTo({ left: largura() * idx, behavior: reduzMov ? 'auto' : 'smooth' });
      marcar();
    }
    function marcar() {
      if (!pontos) return;
      $$('i', pontos).forEach(function (d, i) { d.classList.toggle('on', i === idx); });
    }
    function prox() { irPara(idx + 1); }

    var p = $('#depoPrev'), n = $('#depoNext');
    if (p) p.addEventListener('click', function () { irPara(idx - 1); pausar(); });
    if (n) n.addEventListener('click', function () { prox(); pausar(); });

    trilho.addEventListener('scroll', function () {
      var i = Math.round(trilho.scrollLeft / largura());
      if (i !== idx) { idx = Math.max(0, Math.min(i, itens.length - 1)); marcar(); }
    }, { passive: true });

    function pausar() { if (timer) { clearInterval(timer); timer = null; } }
    function iniciar() { if (!reduzMov && !timer) timer = setInterval(prox, 5200); }
    trilho.addEventListener('mouseenter', pausar);
    trilho.addEventListener('mouseleave', iniciar);
    trilho.addEventListener('touchstart', pausar, { passive: true });
    trilho.addEventListener('touchend', iniciar, { passive: true });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) {
        e[0].isIntersecting ? iniciar() : pausar();
      }, { threshold: 0.3 }).observe(trilho);
    } else iniciar();
  })();

  /* =======================================================
     6. FAQ — acordeão
     ======================================================= */
  $$('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var aberto = btn.getAttribute('aria-expanded') === 'true';
      var painel = btn.nextElementSibling;

      $$('.faq-q').forEach(function (outro) {
        if (outro !== btn) {
          outro.setAttribute('aria-expanded', 'false');
          var r = outro.nextElementSibling;
          if (r) r.style.maxHeight = null;
        }
      });

      btn.setAttribute('aria-expanded', aberto ? 'false' : 'true');
      if (painel) painel.style.maxHeight = aberto ? null : painel.scrollHeight + 'px';
    });
  });

  /* =======================================================
     7. GALERIA — lightbox
     ======================================================= */
  (function lightbox() {
    var lb = $('#lb'), corpo = $('#lbCorpo'), cap = $('#lbCap');
    var itens = $$('.gal-item');
    if (!lb || !itens.length) return;
    var atual = 0, origem = null;

    function mostrar(i) {
      atual = (i + itens.length) % itens.length;
      var it = itens[atual];
      var media = it.querySelector('svg, img');
      corpo.innerHTML = media ? media.outerHTML : '';
      cap.textContent = (it.querySelector('span') || {}).textContent || '';
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      $('#lbX').focus();
    }
    function fechar() {
      lb.hidden = true;
      document.body.style.overflow = '';
      if (origem) origem.focus();
    }

    itens.forEach(function (it, i) {
      it.addEventListener('click', function () { origem = it; mostrar(i); });
    });
    $('#lbX').addEventListener('click', fechar);
    $('#lbPrev').addEventListener('click', function () { mostrar(atual - 1); });
    $('#lbNext').addEventListener('click', function () { mostrar(atual + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
      if (e.key === 'ArrowRight') mostrar(atual + 1);
    });
  })();

  /* =======================================================
     8. FORMULÁRIO DE CAPTAÇÃO
     ======================================================= */
  (function captação() {
    var form = $('#formLead');
    if (!form) return;

    // Preenche telefone com máscara progressiva
    var tel = $('#tel');
    if (tel) {
      tel.addEventListener('input', function () {
        var d = tel.value.replace(/\D/g, '').slice(0, 11);
        var r = d;
        if (d.length > 2) r = '(' + d.slice(0, 2) + ') ' + d.slice(2);
        if (d.length > 7) r = '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
        tel.value = r;
      });
    }

    function erro(campo, msg) {
      var small = $('[data-erro="' + campo + '"]', form);
      var input = $('#' + campo, form);
      if (small) small.textContent = msg || '';
      if (input && input.closest('.campo')) input.closest('.campo').classList.toggle('bad', !!msg);
      return !msg;
    }

    function validar() {
      var ok = true;
      var nome = $('#nome').value.trim();
      ok = erro('nome', nome.length < 3 ? 'Digite seu nome completo.' : '') && ok;

      var digitos = ($('#tel').value || '').replace(/\D/g, '');
      ok = erro('tel', digitos.length < 10 ? 'Informe um WhatsApp válido com DDD.' : '') && ok;

      var email = $('#email').value.trim();
      ok = erro('email', email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'E-mail inválido.' : '') && ok;

      ok = erro('objetivo', !$('#objetivo').value ? 'Escolha seu objetivo.' : '') && ok;
      ok = erro('horario', !$('#horario').value ? 'Escolha o melhor horário.' : '') && ok;
      ok = erro('lgpd', !$('#lgpd').checked ? 'É preciso autorizar o contato.' : '') && ok;
      return ok;
    }

    ['nome', 'tel', 'email', 'objetivo', 'horario'].forEach(function (id) {
      var el = $('#' + id);
      if (el) el.addEventListener('blur', function () { if ($('[data-erro="' + id + '"]', form).textContent) validar(); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validar()) {
        var primeiro = $('.campo.bad input, .campo.bad select', form);
        if (primeiro) primeiro.focus();
        return;
      }

      var dados = {
        id: 'L' + Date.now(),
        nome: $('#nome').value.trim(),
        tel: $('#tel').value.trim(),
        email: $('#email').value.trim(),
        objetivo: $('#objetivo').value,
        horario: $('#horario').value,
        plano: $('#plano').value,
        ciclo: cicloAtual,
        criadoEm: new Date().toISOString()
      };

      // 1) persiste localmente (localStorage — sem backend)
      try {
        var lista = JSON.parse(localStorage.getItem('nepofit_leads') || '[]');
        lista.unshift(dados);
        localStorage.setItem('nepofit_leads', JSON.stringify(lista.slice(0, 200)));
      } catch (err) { /* modo privado: segue sem persistir */ }

      // 2) monta a mensagem para o WhatsApp
      var msg = 'Olá, Nepofit! Quero a aula experimental grátis.%0A' +
        '*Nome:* ' + encodeURIComponent(dados.nome) + '%0A' +
        '*WhatsApp:* ' + encodeURIComponent(dados.tel) + '%0A' +
        '*Objetivo:* ' + encodeURIComponent(dados.objetivo) + '%0A' +
        '*Melhor horário:* ' + encodeURIComponent(dados.horario) + '%0A' +
        '*Plano de interesse:* ' + encodeURIComponent(dados.plano) +
        ' (ciclo ' + cicloAtual + ')';
      var zap = 'https://wa.me/5511999990000?text=' + msg;

      // 3) envio opcional para o CRM (configurável via ?crm= ou constante CRM_URL)
      var params = new URLSearchParams(location.search);
      var crm = params.get('crm') || window.NEPOFIT_CRM_URL || '';
      if (crm) {
        try {
          var u = new URL(crm, location.href);
          u.searchParams.set('nome', dados.nome);
          u.searchParams.set('tel', dados.tel);
          u.searchParams.set('origem', 'lp-nepofit');
          u.searchParams.set('plano', dados.plano);
          // pixel/endpoint de rastreio não bloqueia a página
          var px = new Image();
          px.src = u.toString();
        } catch (err) { /* URL inválida: ignora */ }
      }

      var ok = $('#formOk');
      $('#okTxt').textContent = 'Abrimos o WhatsApp com sua mensagem pronta. Se não abrir, use o botão abaixo — respondemos em até 1 hora útil.';
      $('#okZap').href = zap;
      ok.hidden = false;
      ok.scrollIntoView({ behavior: reduzMov ? 'auto' : 'smooth', block: 'center' });

      window.open(zap, '_blank', 'noopener');
    });

    $('#okNovo').addEventListener('click', function () {
      $('#formOk').hidden = true;
      form.reset();
      $$('.campo', form).forEach(function (c) { c.classList.remove('bad'); });
      $$('.erro', form).forEach(function (s) { s.textContent = ''; });
      $('#nome').focus();
    });
  })();

  /* =======================================================
     9. BOTÃO FLUTUANTE + ANO + âncora ativa
     ======================================================= */
  var zapF = $('#zapFlut');
  if (zapF) {
    zapF.addEventListener('click', function () {
      window.open('https://wa.me/5511999990000?text=Ol%C3%A1%2C%20Nepofit!%20Quero%20conhecer%20os%20planos.', '_blank', 'noopener');
    });
    if ('IntersectionObserver' in window) {
      var teste = $('#teste');
      if (teste) {
        new IntersectionObserver(function (e) {
          zapF.classList.toggle('sai', e[0].isIntersecting);
        }, { threshold: 0.25 }).observe(teste);
      }
    }
  }

  var anoEl = $('#ano');
  if (anoEl) anoEl.textContent = new Date().getFullYear();

  if ('IntersectionObserver' in window) {
    var secoes = $$('main section[id]');
    var links = {};
    $$('#nav a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var obsSec = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('ativo'); });
          if (links[e.target.id]) links[e.target.id].classList.add('ativo');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach(function (s) { obsSec.observe(s); });
  }

  /* =======================================================
     10. CENA 3D — three.js (hero)
     ======================================================= */
  (function cena3D() {
    var canvas = $('#cena3d');
    if (!canvas || typeof THREE === 'undefined') {
      if (canvas) canvas.style.display = 'none';
      return;
    }
    if (reduzMov) { canvas.style.display = 'none'; return; }

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
      canvas.style.display = 'none';
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    var cena = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(52, 1, 0.1, 100);
    camera.position.set(0, 0, 12);

    // ---- Iluminação ----
    cena.add(new THREE.AmbientLight(0x5d7a4a, 0.85));
    var luzPrin = new THREE.DirectionalLight(0xffffff, 1.5);
    luzPrin.position.set(5, 7, 6);
    cena.add(luzPrin);
    var luzVerde = new THREE.PointLight(0xb6ff3c, 2.4, 40);
    luzVerde.position.set(-6, 3, 5);
    cena.add(luzVerde);
    var luzLaranja = new THREE.PointLight(0xff7a3d, 1.6, 40);
    luzLaranja.position.set(6, -4, 3);
    cena.add(luzLaranja);

    // ---- Grupo principal: anel/halter geométrico ----
    var grupo = new THREE.Group();
    cena.add(grupo);

    var matMetal = new THREE.MeshStandardMaterial({
      color: 0x1c2a17, metalness: 0.92, roughness: 0.26,
      emissive: 0x0d1a08, emissiveIntensity: 0.5
    });
    var matVerde = new THREE.MeshStandardMaterial({
      color: 0xb6ff3c, metalness: 0.55, roughness: 0.3,
      emissive: 0x6f9c1c, emissiveIntensity: 0.65
    });

    // Torus (anel externo)
    var torus = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.34, 26, 120), matMetal);
    grupo.add(torus);

    // Núcleo icosaédrico
    var nucleo = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 1), matVerde);
    grupo.add(nucleo);

    // Arame do núcleo
    var wire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.25, 1),
      new THREE.MeshBasicMaterial({ color: 0xb6ff3c, wireframe: true, transparent: true, opacity: 0.32 })
    );
    grupo.add(wire);

    // Halter: barra + discos
    var halter = new THREE.Group();
    var barra = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 5.4, 20), matMetal);
    barra.rotation.z = Math.PI / 2;
    halter.add(barra);
    [-2.35, -1.95, 1.95, 2.35].forEach(function (x, i) {
      var disco = new THREE.Mesh(
        new THREE.CylinderGeometry(i % 2 ? 0.72 : 0.95, i % 2 ? 0.72 : 0.95, 0.3, 28),
        i % 2 ? matVerde : matMetal
      );
      disco.rotation.z = Math.PI / 2;
      disco.position.x = x;
      halter.add(disco);
    });
    halter.position.set(0, 0, 0);
    halter.scale.setScalar(0.92);
    grupo.add(halter);

    // ---- Partículas ----
    var N = 900;
    var pos = new Float32Array(N * 3);
    for (var i = 0; i < N; i++) {
      var r = 7 + Math.random() * 14;
      var t = Math.random() * Math.PI * 2;
      var p = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(p) * Math.cos(t);
      pos[i * 3 + 1] = r * Math.sin(p) * Math.sin(t) * 0.65;
      pos[i * 3 + 2] = r * Math.cos(p) * 0.7 - 4;
    }
    var geoPts = new THREE.BufferGeometry();
    geoPts.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    var particulas = new THREE.Points(geoPts, new THREE.PointsMaterial({
      color: 0xb6ff3c, size: 0.06, transparent: true, opacity: 0.65, sizeAttenuation: true
    }));
    cena.add(particulas);

    // ---- Anéis orbitais finos ----
    var orbitais = [];
    for (var k = 0; k < 3; k++) {
      var anel = new THREE.Mesh(
        new THREE.TorusGeometry(4.2 + k * 1.15, 0.017, 8, 140),
        new THREE.MeshBasicMaterial({ color: k === 1 ? 0xff7a3d : 0xb6ff3c, transparent: true, opacity: 0.4 })
      );
      anel.rotation.x = 1.05 + k * 0.42;
      anel.rotation.y = k * 0.7;
      cena.add(anel);
      orbitais.push(anel);
    }

    // ---- Responsivo ----
    function redimensionar() {
      var pai = canvas.parentElement;
      var w = pai.clientWidth, h = pai.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Em telas pequenas, afasta para não cortar a cena
      camera.position.z = w < 760 ? 15.5 : 12;
      camera.updateProjectionMatrix();
    }
    redimensionar();
    window.addEventListener('resize', redimensionar);

    // ---- Interação do mouse (parallax) ----
    var alvoX = 0, alvoY = 0, curX = 0, curY = 0;
    window.addEventListener('mousemove', function (e) {
      alvoX = (e.clientX / window.innerWidth - 0.5) * 2;
      alvoY = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
    window.addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      alvoX = Math.max(-1, Math.min(1, e.gamma / 35));
      alvoY = Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 45));
    }, { passive: true });

    // ---- Visibilidade (pausa quando fora da tela) ----
    var visivel = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visivel = e[0].isIntersecting; }, { threshold: 0.02 })
        .observe(canvas.parentElement);
    }

    // ---- Loop ----
    var relogio = new THREE.Clock();
    var roda = true;
    document.addEventListener('visibilitychange', function () { roda = !document.hidden; });

    function animar() {
      requestAnimationFrame(animar);
      if (!roda || !visivel) return;

      var t = relogio.getElapsedTime();

      curX += (alvoX - curX) * 0.045;
      curY += (alvoY - curY) * 0.045;

      grupo.rotation.y = t * 0.28 + curX * 0.6;
      grupo.rotation.x = Math.sin(t * 0.4) * 0.16 + curY * 0.35;
      grupo.position.y = Math.sin(t * 0.8) * 0.22;

      nucleo.rotation.x = t * 0.55;
      nucleo.rotation.z = t * 0.38;
      wire.rotation.y = -t * 0.34;
      wire.rotation.x = t * 0.2;
      halter.rotation.x = Math.sin(t * 0.6) * 0.5;
      halter.position.y = Math.sin(t * 1.1) * 0.5;

      particulas.rotation.y = t * 0.045;
      particulas.rotation.x = curY * 0.12;

      orbitais.forEach(function (o, i) {
        o.rotation.z = t * (0.1 + i * 0.07) * (i % 2 ? -1 : 1);
      });

      luzVerde.position.x = Math.sin(t * 0.7) * 7;
      luzVerde.position.y = Math.cos(t * 0.5) * 4;
      luzLaranja.position.x = Math.cos(t * 0.6) * 7;

      camera.position.x = curX * 1.1;
      camera.position.y = -curY * 0.7;
      camera.lookAt(0, 0, 0);

      renderer.render(cena, camera);
    }
    animar();
  })();

})();
