/* Guide ISFATES-DFHI · interactions (sans dépendance) */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement, body = doc.body;
  var LANG = root.lang === 'de' ? 'de' : 'fr';
  var BASE = root.getAttribute('data-root') || '';
  function t(fr, de) { return LANG === 'fr' ? fr : de; }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function icon(name) { return '<svg class="i" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- Langue : mémoriser le choix ---------- */
  store.set('isf-lang', LANG);
  $$('[data-lang-link]').forEach(function (a) {
    a.addEventListener('click', function () {
      store.set('isf-lang', a.getAttribute('data-lang-link'));
      if (location.hash) a.href = a.href.split('#')[0] + location.hash;
    });
  });

  /* ---------- Toast ---------- */
  var toast = doc.createElement('div');
  toast.className = 'toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite');
  body.appendChild(toast);
  var toastTimer;
  function showToast(html) {
    toast.innerHTML = html; toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------- Menus déroulants (grand écran) ---------- */
  var nav = doc.querySelector('.mainnav');
  function closeDrops(except) {
    $$('.mainnav .nav-item.open').forEach(function (li) {
      if (li === except) return;
      li.classList.remove('open');
      li.querySelector('button.nav-btn').setAttribute('aria-expanded', 'false');
    });
  }
  $$('.mainnav button.nav-btn').forEach(function (btn) {
    var li = btn.parentElement;
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !li.classList.contains('open');
      closeDrops(li);
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        closeDrops(li); li.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
        var a = li.querySelector('.nav-panel a'); if (a) a.focus();
      }
    });
    li.querySelector('.nav-panel').addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var items = $$('a', li);
      var i = items.indexOf(doc.activeElement);
      if (i < 0) return;
      e.preventDefault();
      if (e.key === 'ArrowDown') items[Math.min(items.length - 1, i + 1)].focus();
      else if (i === 0) btn.focus(); else items[i - 1].focus();
    });
  });
  doc.addEventListener('click', function (e) { if (nav && !nav.contains(e.target)) closeDrops(); });
  if (nav) nav.addEventListener('focusout', function (e) { if (!nav.contains(e.relatedTarget)) closeDrops(); });

  /* ---------- Tiroir (mobile, tablette) ---------- */
  var drawer = doc.getElementById('drawer');
  var menuBtn = doc.querySelector('.menu-btn');
  function openDrawer() {
    drawer.hidden = false; body.classList.add('drawer-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    drawer.querySelector('.drawer-close').focus();
  }
  function closeDrawer(noFocus) {
    if (drawer.hidden) return;
    drawer.hidden = true; body.classList.remove('drawer-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    if (!noFocus) menuBtn.focus();
  }
  if (drawer && menuBtn) {
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', t('Menu', 'Menü'));
    menuBtn.addEventListener('click', openDrawer);
    drawer.querySelector('.drawer-close').addEventListener('click', function () { closeDrawer(); });
    drawer.addEventListener('click', function (e) { if (e.target === drawer) closeDrawer(); });
    $$('.drawer button.nav-btn').forEach(function (btn) {
      var li = btn.parentElement;
      if (li.classList.contains('current')) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
      btn.addEventListener('click', function () {
        var open = li.classList.toggle('open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    drawer.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('button, a[href]', drawer).filter(function (x) { return x.offsetParent !== null; });
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth >= 1180) closeDrawer(true); });
  }

  /* ---------- Ouvrir l'accordéon qui contient la cible d'un lien ---------- */
  function revealTarget(hash) {
    if (!hash || hash.length < 2) return;
    var el;
    try { el = doc.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) { return; }
    if (!el) return;
    var d = el.closest('details');
    while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); }
    var panel = el.closest('.faq-panel');
    if (panel && panel.hidden) {
      var tab = doc.querySelector('[aria-controls="' + panel.id + '"]');
      if (tab) tab.click();
    }
  }
  window.addEventListener('hashchange', function () { revealTarget(location.hash); });
  revealTarget(location.hash);
  if (location.hash) {
    var tgt = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (tgt) setTimeout(function () { tgt.scrollIntoView(); }, 0);
  }

  /* ---------- Sommaire : section en cours ---------- */
  var tocLinks = $$('.side .toc a');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var targets = tocLinks.map(function (a) { return doc.getElementById(a.getAttribute('href').slice(1)); });
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var cur = null;
      for (var i = 0; i < targets.length; i++) {
        if (!targets[i]) continue;
        if (targets[i].getBoundingClientRect().top < window.innerHeight * 0.35) cur = targets[i].id;
      }
      tocLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + cur); });
    }, { rootMargin: '0px 0px -60% 0px' });
    targets.forEach(function (x) { if (x) io.observe(x); });
  }
  $$('.m-toc a').forEach(function (a) {
    a.addEventListener('click', function () { a.closest('details').open = false; });
  });

  /* ---------- Copier le lien d'une section ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = doc.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); }
      body.removeChild(ta);
    });
  }
  $$('.sec-h h2').forEach(function (h2) {
    var sec = h2.closest('section[id]');
    if (!sec) return;
    var b = doc.createElement('button');
    b.type = 'button'; b.className = 'anchor-btn'; b.innerHTML = icon('link');
    b.setAttribute('aria-label', t('Copier le lien vers cette section', 'Link zu diesem Abschnitt kopieren'));
    b.title = b.getAttribute('aria-label');
    b.addEventListener('click', function () {
      var u = location.href.split('#')[0] + '#' + sec.id;
      copyText(u).then(function () {
        b.classList.add('done'); b.innerHTML = icon('check');
        showToast(icon('check') + t('Lien copié', 'Link kopiert'));
        setTimeout(function () { b.classList.remove('done'); b.innerHTML = icon('link'); }, 1800);
      }, function () { location.hash = sec.id; });
    });
    h2.appendChild(b);
  });

  /* ---------- Listes à cocher (enregistrées dans le navigateur) ---------- */
  $$('.todo[data-key]').forEach(function (list) {
    var k = list.getAttribute('data-key');
    var key = 'isf-todo-' + k;
    var saved = {};
    try { saved = JSON.parse(store.get(key) || '{}'); } catch (e) { saved = {}; }
    var boxes = $$('input[type=checkbox]', list);
    var counter = doc.querySelector('[data-count-for="' + k + '"]');
    var meter = doc.createElement('div');
    meter.className = 'todo-meter'; meter.setAttribute('aria-hidden', 'true'); meter.innerHTML = '<span></span>';
    list.parentNode.insertBefore(meter, list);
    var reset = doc.createElement('button');
    reset.type = 'button'; reset.className = 'todo-reset';
    reset.innerHTML = icon('refresh') + t('Réinitialiser la liste', 'Liste zurücksetzen');
    list.parentNode.insertBefore(reset, list.nextSibling);
    function update(celebrate) {
      var n = 0; boxes.forEach(function (b) { if (b.checked) n++; });
      if (counter) counter.textContent = n + ' / ' + boxes.length;
      meter.firstChild.style.width = (boxes.length ? n / boxes.length * 100 : 0) + '%';
      meter.classList.toggle('full', n === boxes.length && n > 0);
      reset.hidden = n === 0;
      if (celebrate && n === boxes.length) showToast(icon('party') + t('Tout est prêt, bravo !', 'Alles erledigt – super!'));
    }
    boxes.forEach(function (b, i) {
      b.checked = !!saved[i];
      b.addEventListener('change', function () { saved[i] = b.checked; store.set(key, JSON.stringify(saved)); update(b.checked); });
    });
    reset.addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); saved = {}; store.del(key); update(false); });
    update(false);
  });

  /* ---------- Onglets FAQ ---------- */
  var tabs = $$('.faq-tabs [role=tab]');
  function selectTab(tab, focus) {
    tabs.forEach(function (tb) {
      var sel = tb === tab;
      tb.setAttribute('aria-selected', sel ? 'true' : 'false');
      tb.tabIndex = sel ? 0 : -1;
      var p = doc.getElementById(tb.getAttribute('aria-controls')); if (p) p.hidden = !sel;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); selectTab(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });
  var selTab = tabs.filter(function (tb) { return tb.getAttribute('aria-selected') === 'true'; })[0];
  if (selTab) { selectTab(selTab); revealTarget(location.hash); }

  /* ---------- Visionneuse (infographies) ---------- */
  var zoomImgs = $$('img[data-zoom]');
  var lb = null, lbIndex = 0, lbReturn = null;
  if (zoomImgs.length) {
    lb = doc.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', t('Image agrandie', 'Vergrößertes Bild'));
    lb.innerHTML = '<span class="lb-count"></span>' +
      '<button type="button" class="lb-close" aria-label="' + t('Fermer', 'Schließen') + '">' + icon('x') + '</button>' +
      '<button type="button" class="lb-prev" aria-label="' + t('Image précédente', 'Vorheriges Bild') + '">' + icon('chevl') + '</button>' +
      '<button type="button" class="lb-next" aria-label="' + t('Image suivante', 'Nächstes Bild') + '">' + icon('chevr') + '</button>' +
      '<figure><img alt=""><figcaption></figcaption></figure>';
    body.appendChild(lb);
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption'), lbCount = lb.querySelector('.lb-count');
    var showImg = function (i) {
      lbIndex = (i + zoomImgs.length) % zoomImgs.length;
      var img = zoomImgs[lbIndex];
      lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt; lbCap.textContent = img.alt;
      lbCount.textContent = (lbIndex + 1) + ' / ' + zoomImgs.length;
    };
    lb.showImg = showImg;
    var openLb = function (i) {
      lbReturn = doc.activeElement; showImg(i);
      lb.classList.add('open'); body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
    };
    lb.close = function () {
      if (!lb.classList.contains('open')) return;
      lb.classList.remove('open'); body.style.overflow = '';
      if (lbReturn && lbReturn.focus) lbReturn.focus();
    };
    lb.addEventListener('click', function (e) {
      if (e.target.closest('.lb-prev')) { showImg(lbIndex - 1); return; }
      if (e.target.closest('.lb-next')) { showImg(lbIndex + 1); return; }
      if (e.target === lbImg) return;
      lb.close();
    });
    var touchX = null;
    lb.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) showImg(lbIndex + (dx < 0 ? 1 : -1));
      touchX = null;
    });
    zoomImgs.forEach(function (img, i) {
      var wrap = doc.createElement('span'); wrap.className = 'zoom-wrap';
      img.parentNode.insertBefore(wrap, img); wrap.appendChild(img);
      img.tabIndex = 0; img.setAttribute('role', 'button');
      img.setAttribute('aria-label', t('Agrandir : ', 'Vergrößern: ') + img.alt);
      img.addEventListener('click', function () { openLb(i); });
      img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLb(i); } });
    });
    if (zoomImgs.length < 2) { lb.querySelector('.lb-prev').hidden = true; lb.querySelector('.lb-next').hidden = true; }
  }

  /* ---------- Recherche dans tout le guide ---------- */
  var dlg = doc.createElement('div');
  dlg.className = 'search-dlg';
  dlg.innerHTML = '<div class="search-box" role="dialog" aria-modal="true" aria-label="' + t('Rechercher dans le guide', 'Im Leitfaden suchen') + '">' +
    '<div class="search-field">' + icon('search') +
    '<input type="search" enterkeyhint="search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="searchResults" aria-autocomplete="list" ' +
    'aria-label="' + t('Rechercher dans le guide', 'Im Leitfaden suchen') + '" placeholder="' + t('Visa, CAF, 101 000…', 'Visum, CAF, 101 000 …') + '">' +
    '<button type="button" class="tb-btn search-close" aria-label="' + t('Fermer', 'Schließen') + '">' + icon('x') + '</button></div>' +
    '<ul class="search-results" id="searchResults" role="listbox" aria-label="' + t('Résultats', 'Ergebnisse') + '"></ul>' +
    '<p class="sr-only" role="status"></p>' +
    '<div class="search-hint">' + t('↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer', '↑ ↓ zum Auswählen · Enter zum Öffnen · Esc zum Schließen') + '</div></div>';
  body.appendChild(dlg);
  var sInput = dlg.querySelector('input'), sList = dlg.querySelector('.search-results'), sClose = dlg.querySelector('.search-close'), sStatus = dlg.querySelector('[role=status]');
  var index = null, loading = null, sReturn = null, sSel = 0;
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘ʼ]/g, "'").replace(/[\u00a0\u202f\u2009]/g, ' '); }
  /* « 101 000 », « 101.000 » et « 101000 » sont équivalents */
  function digits(s) { return s.replace(/(\d)[ .](?=\d{3}(?!\d))/g, '$1'); }
  var STOP = ' le la les l un une des de du d a au aux en et ou est sur pour dans par mon ma mes ton ta tes je tu qu que quel quelle quels quelles combien coute comment der die das den dem ein eine einen und oder ist im in an am auf fur zu zum zur mit von vom mein meine ich wie viel kostet was wann wo ';
  function terms(s) {
    var all = digits(norm(s)).split(/[^a-z0-9ß&€œæ.@-]+/).map(function (w) { return w.replace(/^[.-]+|[.-]+$/g, ''); }).filter(Boolean);
    var kept = all.filter(function (w) { return STOP.indexOf(' ' + w + ' ') < 0; });
    return kept.length ? kept : all;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function loadIndex() {
    if (index || loading) return loading;
    loading = fetch(BASE + 'assets/search-' + LANG + '.json').then(function (r) { return r.json(); }).then(function (data) {
      index = data.map(function (it) { it.nt = norm(it.t + ' ' + it.p); it.nx = norm(it.x); it.nk = digits(norm(it.k || '')); it.nd = digits(it.nx); return it; });
      render();
    }).catch(function () {
      sList.innerHTML = '<li class="search-empty">' + t('Recherche indisponible hors connexion.', 'Suche offline nicht verfügbar.') + '</li>';
    });
    return loading;
  }
  function snippet(it, q) {
    var m = q && new RegExp(/^\d{4,}$/.test(q) ? q.split('').join('[ .]?') : q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).exec(it.nx);
    if (!m) return esc(it.x.slice(0, 120)) + (it.x.length > 120 ? '…' : '');
    var i = m.index, end = i + m[0].length, start = Math.max(0, i - 50);
    return (start > 0 ? '…' : '') + esc(it.x.slice(start, i)) + '<mark>' + esc(it.x.slice(i, end)) + '</mark>' + esc(it.x.slice(end, end + 80)) + (end + 80 < it.x.length ? '…' : '');
  }
  function match(it, w) {
    var s = it.nt.indexOf(w) >= 0 ? 10 : 0;
    if (it.nk && (' ' + it.nk).search('[^a-z0-9]' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) >= 0) s += 6;
    var n = it.nd.split(w).length - 1;
    return s + (n ? Math.min(5, n) : 0);
  }
  function render() {
    if (!index) { sList.innerHTML = '<li class="search-empty">…</li>'; return; }
    var words = terms(sInput.value), res = [];
    sStatus.textContent = ''; sInput.removeAttribute('aria-activedescendant');
    if (!words.length) {
      sList.innerHTML = '<li class="search-empty">' + t('Tape un mot : visa, CAF, logement, Anmeldung…', 'Gib ein Wort ein: Visum, CAF, Wohnung, Anmeldung …') + '</li>';
      return;
    }
    index.forEach(function (it) {
      var score = 0, ok = true;
      words.forEach(function (w) {
        var s = match(it, w) || (w.length > 4 && /[sx]$/.test(w) ? match(it, w.slice(0, -1)) : 0);
        if (s) score += s; else ok = false;
      });
      if (ok) res.push({ it: it, score: score });
    });
    res.sort(function (a, b) { return b.score - a.score; });
    sSel = 0;
    if (!res.length) {
      sList.innerHTML = '<li class="search-empty">' + esc(t('Aucun résultat pour « ' + sInput.value + ' ». Essaie un seul mot ou un sigle.', 'Keine Treffer für „' + sInput.value + '“. Versuche es mit einem einzelnen Wort oder einer Abkürzung.')) +
        '<br><a href="' + BASE + t('fr/contacts/', 'de/kontakte/') + '">' + t('Voir les contacts', 'Kontakte ansehen') + '</a> · <a href="' + BASE + t('fr/faq/', 'de/faq/') + '">' + t('Voir la FAQ', 'FAQ ansehen') + '</a></li>';
      sStatus.textContent = t('Aucun résultat', 'Keine Treffer');
      return;
    }
    sList.innerHTML = res.slice(0, 30).map(function (r, i) {
      return '<li role="presentation"><a id="sr-' + i + '" tabindex="-1" href="' + BASE + r.it.u + '" role="option" aria-selected="' + (i === 0) + '">' + icon('right') +
        '<span><b>' + esc(r.it.t) + '</b>' + (r.it.p !== r.it.t ? '<em>' + esc(r.it.p) + '</em>' : '') + '<small>' + snippet(r.it, words[0]) + '</small></span></a></li>';
    }).join('');
    sInput.setAttribute('aria-activedescendant', 'sr-0');
    var n = Math.min(30, res.length);
    sStatus.textContent = t(n + (n > 1 ? ' résultats' : ' résultat'), n + ' Treffer');
  }
  function moveSel(d) {
    var as = $$('a', sList); if (!as.length) return;
    sSel = (sSel + d + as.length) % as.length;
    as.forEach(function (a, i) { a.setAttribute('aria-selected', i === sSel ? 'true' : 'false'); });
    sInput.setAttribute('aria-activedescendant', as[sSel].id);
    as[sSel].scrollIntoView({ block: 'nearest' });
  }
  function openSearch() {
    sReturn = doc.activeElement;
    closeDrops(); if (drawer) closeDrawer(true);
    dlg.classList.add('open'); body.style.overflow = 'hidden';
    sInput.value = ''; render(); sInput.focus(); loadIndex();
  }
  function closeSearch() {
    if (!dlg.classList.contains('open')) return;
    dlg.classList.remove('open'); body.style.overflow = '';
    if (sReturn && sReturn.focus) sReturn.focus();
  }
  $$('[data-search]').forEach(function (b) { b.addEventListener('click', openSearch); });
  sClose.addEventListener('click', closeSearch);
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { closeSearch(); return; }
    var a = e.target.closest('.search-results a');
    if (a) {
      var here = location.pathname, there = new URL(a.href, location.href);
      if (there.pathname === here) { e.preventDefault(); dlg.classList.remove('open'); body.style.overflow = ''; location.hash = there.hash; revealTarget(there.hash); }
    }
  });
  sInput.addEventListener('input', render);
  sInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
    else if (e.key === 'Enter') { e.preventDefault(); var a = $$('a', sList)[sSel]; if (a) a.click(); }
  });

  /* ---------- Haut de page ---------- */
  var toTop = doc.createElement('button');
  toTop.type = 'button'; toTop.className = 'to-top'; toTop.innerHTML = icon('up');
  toTop.setAttribute('aria-label', t('Haut de page', 'Nach oben'));
  body.appendChild(toTop);
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0 }); doc.getElementById('main').focus({ preventScroll: true }); });
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { toTop.classList.toggle('show', window.scrollY > 900); ticking = false; });
  }, { passive: true });

  /* ---------- Clavier ---------- */
  doc.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '') || e.target.isContentEditable;
    if (e.key === 'Escape') {
      if (dlg.classList.contains('open')) { closeSearch(); return; }
      if (lb && lb.classList.contains('open')) { lb.close(); return; }
      if (drawer && !drawer.hidden) { closeDrawer(); return; }
      var open = doc.querySelector('.mainnav .nav-item.open');
      if (open) { closeDrops(); open.querySelector('.nav-btn').focus(); }
      return;
    }
    if (lb && lb.classList.contains('open')) {
      if (e.key === 'ArrowRight') lb.showImg(lbIndex + 1);
      if (e.key === 'ArrowLeft') lb.showImg(lbIndex - 1);
      if (e.key === 'Tab') {
        var f = $$('button:not([hidden])', lb), i = f.indexOf(doc.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
      return;
    }
    if (dlg.classList.contains('open') && e.key === 'Tab') {
      e.preventDefault(); (doc.activeElement === sInput ? sClose : sInput).focus(); return;
    }
    if (!typing && (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'))) { e.preventDefault(); openSearch(); }
  });

  /* ---------- Impression : déplier les accordéons ---------- */
  var printOpened = [];
  window.addEventListener('beforeprint', function () {
    printOpened = $$('details:not([open])'); printOpened.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () { printOpened.forEach(function (d) { d.open = false; }); });
})();
