/* Nirvo Tools — camada de app: PWA, busca, favoritos/recentes, navegação, atalhos, arrastar-e-soltar.
   A lógica das 10 ferramentas continua no index.html; aqui só a experiência de aplicativo. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('nirvo-tools:' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('nirvo-tools:' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var favs = store.get('favs', []);
  var recents = store.get('recents', []); /* [{id, ts}] mais recente primeiro */
  var filter = 'todas';
  var current = 'qr';
  var isMobile = function () { return matchMedia('(max-width:760px)').matches; };

  /* ---------- monta a estrutura: lateral (marca/busca/grade) + principal (ferramenta) ---------- */
  var wrap = document.querySelector('.wrap');
  var shell = document.createElement('div'); shell.className = 'app-shell';
  var side = document.createElement('aside'); side.className = 'app-side';
  var main = document.createElement('main'); main.className = 'app-main';
  wrap.appendChild(shell); shell.appendChild(side); shell.appendChild(main);

  var q = function (s) { return document.querySelector(s); };
  [q('.topbar'), q('.eyebrow'), q('h1'), q('.sub'), q('.badges')].forEach(function (el) { if (el) { el.classList.add('home-only'); side.appendChild(el); } });

  var search = document.createElement('div');
  search.className = 'searchbox home-only';
  search.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
    '<input id="toolSearch" type="search" placeholder="Buscar ferramenta…" autocomplete="off" aria-label="Buscar ferramenta"><kbd>/</kbd>';
  side.appendChild(search);

  var chips = document.createElement('div');
  chips.className = 'chips home-only';
  chips.innerHTML = '<button class="chip on" data-filter="todas">Todas</button>' +
    '<button class="chip" data-filter="favoritos">★ Favoritos</button>' +
    '<button class="chip" data-filter="recentes">Recentes</button>';
  side.appendChild(chips);

  var head = q('.section-head'); if (head) { head.classList.add('home-only'); side.appendChild(head); }
  var gridcard = q('.gridcard'); if (gridcard) { gridcard.classList.add('home-only'); side.appendChild(gridcard); }
  var empty = document.createElement('div');
  empty.className = 'empty home-only'; empty.id = 'gridEmpty';
  if (gridcard) gridcard.appendChild(empty);

  var history = document.createElement('div');
  history.className = 'history home-only';
  history.innerHTML = '<div class="history-head"><b>Histórico neste aparelho</b><button id="histClear" type="button">Limpar</button></div><div id="histList"></div>';
  side.appendChild(history);

  var pwa = q('.pwa'); if (pwa) { pwa.classList.add('home-only'); side.appendChild(pwa); }

  var backbar = document.createElement('div');
  backbar.className = 'backbar';
  backbar.innerHTML = '<button class="backbtn" id="backBtn" type="button">← Ferramentas</button><span class="offline-tag">Offline — tudo funciona</span>';
  main.appendChild(backbar);
  [q('.panel'), q('.privacy'), q('footer')].forEach(function (el) { if (el) main.appendChild(el); });

  /* texto de privacidade atualizado: favoritos/recentes ficam só no aparelho */
  var priv = q('.privacy span');
  if (priv) priv.textContent = 'As ferramentas processam tudo neste dispositivo. Sem cadastro e sem envio de arquivos — favoritos e recentes ficam só aqui, no seu aparelho.';

  /* ---------- favoritos nos cards + tecla de atalho ---------- */
  document.querySelectorAll('.tool').forEach(function (b, i) {
    var desc = b.querySelector('span'); if (desc) desc.className = 'desc';
    var star = document.createElement('span');
    star.className = 'fav' + (favs.indexOf(b.dataset.id) > -1 ? ' on' : '');
    star.textContent = '★'; star.title = 'Favoritar';
    star.setAttribute('role', 'button'); star.setAttribute('aria-label', 'Favoritar ' + b.dataset.id);
    star.addEventListener('click', function (e) {
      e.stopPropagation();
      var id = b.dataset.id, at = favs.indexOf(id);
      if (at > -1) favs.splice(at, 1); else favs.unshift(id);
      store.set('favs', favs);
      star.classList.toggle('on', at === -1);
      applyFilter();
    });
    b.appendChild(star);
    var key = document.createElement('span');
    key.className = 'key'; key.textContent = (i + 1) % 10;
    b.appendChild(key);
  });

  /* ---------- busca + filtros ---------- */
  var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
  function applyFilter() {
    var term = norm(($('toolSearch') || {}).value || '');
    var recentIds = recents.map(function (r) { return r.id; });
    var visible = 0;
    document.querySelectorAll('.tool').forEach(function (b) {
      var id = b.dataset.id;
      var okFilter = filter === 'todas' || (filter === 'favoritos' && favs.indexOf(id) > -1) || (filter === 'recentes' && recentIds.indexOf(id) > -1);
      var okTerm = !term || norm(b.textContent).indexOf(term) > -1;
      var show = okFilter && okTerm;
      b.classList.toggle('hide', !show);
      if (show) visible++;
    });
    empty.classList.toggle('show', visible === 0);
    empty.innerHTML = filter === 'favoritos' && !term
      ? 'Nenhum favorito ainda.<br>Toque na ★ de uma ferramenta para guardar aqui.'
      : filter === 'recentes' && !term
        ? 'Nada por aqui ainda.<br>As ferramentas que você usar aparecem nesta lista.'
        : 'Nenhuma ferramenta com esse nome.<br>Tente “qr”, “pdf” ou “senha”.';
    document.querySelectorAll('.chip').forEach(function (c) { c.classList.toggle('on', c.dataset.filter === filter); });
    document.querySelectorAll('.bottomnav button[data-nav]').forEach(function (n) {
      n.classList.toggle('on', document.body.dataset.view === 'home' && n.dataset.nav === filter);
    });
  }
  $('toolSearch').addEventListener('input', applyFilter);
  chips.addEventListener('click', function (e) {
    var c = e.target.closest('.chip'); if (!c) return;
    filter = c.dataset.filter; applyFilter();
  });

  /* ---------- histórico local ---------- */
  var NAMES = {};
  if (typeof TOOLS !== 'undefined') TOOLS.forEach(function (t) { NAMES[t[0]] = t[1]; });
  function renderHistory() {
    var list = $('histList');
    if (!recents.length) { list.innerHTML = '<div class="none">Suas últimas ferramentas aparecem aqui.</div>'; return; }
    list.innerHTML = '';
    recents.slice(0, 5).forEach(function (r) {
      var when = new Date(r.ts);
      var label = when.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' +
        when.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      var b = document.createElement('button');
      b.className = 'history-item'; b.type = 'button';
      b.innerHTML = '<b></b><span></span>';
      b.querySelector('b').textContent = NAMES[r.id] || r.id;
      b.querySelector('span').textContent = label;
      b.addEventListener('click', function () { openTool(r.id); });
      list.appendChild(b);
    });
  }
  $('histClear').addEventListener('click', function () {
    recents = []; store.set('recents', recents); renderHistory(); applyFilter();
  });

  /* ---------- abrir ferramenta / voltar ---------- */
  function setView(v) {
    document.body.dataset.view = v;
    applyFilter();
    if (v === 'tool' && isMobile()) window.scrollTo({ top: 0 });
  }
  function openTool(id) {
    current = id;
    if (typeof select === 'function') select(id);
    recents = [{ id: id, ts: Date.now() }].concat(recents.filter(function (r) { return r.id !== id; })).slice(0, 12);
    store.set('recents', recents);
    renderHistory();
    try { history.replaceState(null, '', '?tool=' + id); } catch (e) {}
    setView('tool');
  }
  document.querySelectorAll('.tool').forEach(function (b) {
    b.addEventListener('click', function () { openTool(b.dataset.id); });
  });
  $('backBtn').addEventListener('click', function () { setView('home'); });

  /* ---------- navegação inferior (celular) ---------- */
  var nav = document.createElement('nav');
  nav.className = 'bottomnav'; nav.setAttribute('aria-label', 'Navegação do app');
  nav.innerHTML =
    '<button type="button" data-nav="todas"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>Início</button>' +
    '<button type="button" data-nav="favoritos"><svg viewBox="0 0 24 24"><path d="M12 4l2.3 4.9 5.4.7-4 3.7 1 5.3L12 16l-4.7 2.6 1-5.3-4-3.7 5.4-.7z"/></svg>Favoritos</button>' +
    '<button type="button" data-nav="recentes"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>Recentes</button>' +
    '<button type="button" id="navInstall"><svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>Instalar</button>';
  document.body.appendChild(nav);
  nav.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'navInstall') { installApp(); return; }
    filter = b.dataset.nav; setView('home');
  });

  /* ---------- instalar app (Android/PC direto; iOS com passo a passo) ---------- */
  var modal = document.createElement('div');
  modal.className = 'install-modal'; modal.id = 'installModal';
  modal.innerHTML = '<div class="install-card" role="dialog" aria-label="Instalar o Nirvo Tools">' +
    '<h3>Instalar o Nirvo Tools</h3><p id="installText"></p><ol id="installSteps"></ol>' +
    '<div class="row"><button class="btn" id="installGo" type="button">Instalar agora</button>' +
    '<button class="btn ghost" id="installClose" type="button">Agora não</button></div></div>';
  document.body.appendChild(modal);
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  function closeModal() { modal.classList.remove('show'); }
  $('installClose').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

  window.installApp = function () {
    if (installed) {
      $('installText').textContent = 'O Nirvo Tools já está instalado neste aparelho. É só abrir pelo ícone.';
      $('installSteps').innerHTML = ''; $('installGo').hidden = true;
      modal.classList.add('show'); return;
    }
    if (typeof deferredPrompt !== 'undefined' && deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then(function () { deferredPrompt = null; });
      return;
    }
    $('installGo').hidden = true;
    if (isIOS) {
      $('installText').textContent = 'No iPhone/iPad a instalação é pelo Safari, em 10 segundos:';
      $('installSteps').innerHTML = '<li>Toque no botão <b>Compartilhar</b> (quadrado com seta ↑)</li>' +
        '<li>Desça e toque em <b>“Adicionar à Tela de Início”</b></li>' +
        '<li>Confirme em <b>Adicionar</b> — o ícone aparece na tela inicial</li>';
    } else {
      $('installText').textContent = 'Se o botão de instalar não aparecer automaticamente:';
      $('installSteps').innerHTML = '<li>Abra o menu do navegador (<b>⋮</b> no Android, ícone de instalar na barra de endereço no PC)</li>' +
        '<li>Toque em <b>“Instalar app”</b> ou <b>“Adicionar à tela inicial”</b></li>' +
        '<li>Confirme — abre em janela própria e funciona offline</li>';
    }
    modal.classList.add('show');
  };
  $('installGo').addEventListener('click', function () { closeModal(); window.installApp(); });
  if (installed) {
    var pwaBtn = q('.pwa .btn'); if (pwaBtn) pwaBtn.textContent = 'App instalado ✓';
    var navBtn = $('navInstall'); if (navBtn) navBtn.style.display = 'none';
  }

  /* ---------- atalhos de teclado (PC) ---------- */
  document.addEventListener('keydown', function (e) {
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault(); setView('home'); $('toolSearch').focus(); $('toolSearch').select(); return;
    }
    if (typing) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.key === '/') { e.preventDefault(); setView('home'); $('toolSearch').focus(); return; }
    if (e.key === 'Escape' && isMobile() && document.body.dataset.view === 'tool') { setView('home'); return; }
    if (/^[0-9]$/.test(e.key) && typeof TOOLS !== 'undefined') {
      var idx = e.key === '0' ? 9 : parseInt(e.key, 10) - 1;
      if (TOOLS[idx]) openTool(TOOLS[idx][0]);
    }
  });

  /* ---------- arrastar e soltar arquivos (imagens / PDF) ---------- */
  document.querySelectorAll('.drop').forEach(function (drop) {
    var input = drop.querySelector('input[type=file]'); if (!input) return;
    ['dragenter', 'dragover'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('dragover'); });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('dragover'); });
    });
    drop.addEventListener('drop', function (e) {
      var files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
      if (!files.length) return;
      if (!input.multiple) files = files.slice(0, 1);
      try {
        var dt = new DataTransfer();
        files.forEach(function (f) { dt.items.add(f); });
        input.files = dt.files;
      } catch (err) { return; }
      input.dispatchEvent(new Event('change', { bubbles: true }));
      if (input.id === 'imgIn' && typeof img === 'function') img();
    });
  });
  /* soltar arquivo em qualquer lugar da tela abre a ferramenta certa */
  ['dragover', 'drop'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); });
  });
  document.addEventListener('drop', function (e) {
    if (e.target.closest && e.target.closest('.drop')) return;
    var files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
    if (!files.length) return;
    var f = files[0];
    if (/^image\//.test(f.type)) {
      openTool('imagens');
      var input = $('imgIn');
      try { var dt = new DataTransfer(); dt.items.add(f); input.files = dt.files; } catch (err) { return; }
      if (typeof img === 'function') img();
    } else if (f.type === 'application/pdf' || /\.pdf$/i.test(f.name)) {
      openTool('pdf');
      var pinput = $('pdfs');
      try { var dt2 = new DataTransfer(); files.forEach(function (x) { dt2.items.add(x); }); pinput.files = dt2.files; } catch (err) { return; }
      pinput.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  /* ---------- offline: selo + service worker ---------- */
  function netState() { document.body.classList.toggle('is-offline', !navigator.onLine); }
  addEventListener('online', netState); addEventListener('offline', netState); netState();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  /* ---------- estado inicial (atalho ?tool= ou última usada no PC) ---------- */
  var wanted = new URLSearchParams(location.search).get('tool');
  var valid = typeof TOOLS !== 'undefined' && TOOLS.some(function (t) { return t[0] === wanted; });
  renderHistory();
  if (valid) openTool(wanted);
  else if (!isMobile() && recents.length && NAMES[recents[0].id]) { current = recents[0].id; if (typeof select === 'function') select(current); setView('tool'); }
  else setView('home');
  applyFilter();
})();
