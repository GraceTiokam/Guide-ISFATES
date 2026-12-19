/* Guide de l'Isfatessien.ne – interactions */
(function () {
  var root = document.documentElement;
  var body = document.body;
  root.classList.remove('no-js');

  function icon(name, cls) {
    return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  function lang() { return root.getAttribute('data-lang') === 'fr' ? 'fr' : 'de'; }
  function t(de, fr) { return lang() === 'fr' ? fr : de; }

  /* ---------- Language (DE default, FR via switch) ---------- */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var titles = {
    de: "Leitfaden für Isfatessien.ne – Studierende aus Nicht-EU-Ländern | ISFATES-DFHI",
    fr: "Guide de l'Isfatessien.ne – Étudiant·e·s hors UE | ISFATES-DFHI"
  };
  var langListeners = [];
  function setLang(l, save) {
    if (l !== 'fr') l = 'de';
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l);
    document.title = titles[l];
    var tg = document.getElementById('langToggle');
    if (tg) {
      tg.setAttribute('aria-checked', l === 'fr' ? 'true' : 'false');
      tg.setAttribute('aria-label', l === 'fr' ? 'Passer en allemand' : 'Auf Französisch umschalten');
    }
    if (save) {
      store.set('isf-lang', l);
      /* keep a shareable URL in sync with the chosen language */
      try {
        var u = new URL(location.href);
        if (l === 'fr') u.searchParams.set('lang', 'fr'); else u.searchParams.delete('lang');
        history.replaceState(null, '', u.toString());
      } catch (e) {}
    }
    langListeners.forEach(function (fn) { fn(l); });
  }
  var params = new URLSearchParams(location.search);
  setLang(params.get('lang') || store.get('isf-lang') || 'de', false);

  document.getElementById('langToggle').addEventListener('click', function () {
    setLang(lang() === 'de' ? 'fr' : 'de', true);
  });
  document.querySelectorAll('[data-set-lang]').forEach(function (el) {
    el.addEventListener('click', function () { setLang(el.getAttribute('data-set-lang'), true); });
  });

  /* ---------- Toast ---------- */
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  body.appendChild(toast);
  var toastTimer;
  function showToast(html) {
    toast.innerHTML = html;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------- Navigation ---------- */
  var menuBtn = document.getElementById('menuBtn');
  function closeDrops() {
    document.querySelectorAll('.main-nav li.open').forEach(function (o) {
      o.classList.remove('open');
      o.firstElementChild.setAttribute('aria-expanded', 'false');
    });
  }
  function closeMenu() {
    body.classList.remove('nav-open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }
  menuBtn.addEventListener('click', function () {
    var open = body.classList.toggle('nav-open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  var dropBtns = document.querySelectorAll('.main-nav [data-drop]');
  dropBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var li = btn.parentElement;
      var was = li.classList.contains('open');
      closeDrops();
      if (!was) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
    /* keyboard: arrow down opens the menu and focuses the first entry */
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        var li = btn.parentElement;
        if (!li.classList.contains('open')) { closeDrops(); li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
        var first = li.querySelector('.dropdown a');
        if (first) first.focus();
      }
    });
  });
  document.querySelectorAll('.main-nav .dropdown').forEach(function (dd) {
    dd.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var items = Array.prototype.slice.call(dd.querySelectorAll('a'));
      var i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      if (e.key === 'ArrowDown') items[Math.min(items.length - 1, i + 1)].focus();
      else if (i === 0) dd.parentElement.firstElementChild.focus();
      else items[i - 1].focus();
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.main-nav')) closeDrops();
  });
  document.querySelectorAll('.main-nav a').forEach(function (a) {
    a.addEventListener('click', function () { closeMenu(); closeDrops(); });
  });

  /* ---------- Scroll: progress, header, back to top, active link ---------- */
  var bar = document.querySelector('.progress');
  var toTop = document.querySelector('.to-top');
  var ring = toTop.querySelector('.ring circle');
  var RING = 150.8;
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var links = {};
  document.querySelectorAll('.dropdown a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var ticking = false;
  var lastCurrent;
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var ratio = max > 0 ? h.scrollTop / max : 0;
    bar.style.width = (ratio * 100) + '%';
    if (ring) ring.style.strokeDashoffset = RING * (1 - ratio);
    toTop.classList.toggle('show', h.scrollTop > 700);
    body.classList.toggle('scrolled', h.scrollTop > 40);
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top < 140) current = sections[i].id; else break;
    }
    if (current !== lastCurrent) {
      lastCurrent = current;
      Object.keys(links).forEach(function (k) { links[k].classList.toggle('active', k === current); });
      document.querySelectorAll('.main-nav > ul > li').forEach(function (li) {
        li.classList.toggle('current', !!(current && links[current] && li.contains(links[current])));
      });
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- Reveal on scroll ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -60px 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Open accordions that contain the link target ---------- */
  function revealTarget(hash) {
    if (!hash || hash.length < 2) return;
    var el;
    try { el = document.querySelector(hash); } catch (e) { return; }
    if (!el) return;
    var d = el.closest('details');
    while (d) { d.open = true; d = d.parentElement && d.parentElement.closest('details'); }
    var r = el.closest('.reveal'); if (r) r.classList.add('in');
  }
  window.addEventListener('hashchange', function () { revealTarget(location.hash); });
  revealTarget(location.hash);

  /* ---------- Copy a link to each section ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); }
      body.removeChild(ta);
    });
  }
  document.querySelectorAll('section[id] .sec-band h2').forEach(function (h2) {
    var sec = h2.closest('section[id]');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'anchor-btn';
    b.innerHTML = icon('link');
    function lbl() { b.setAttribute('aria-label', t('Link zu diesem Abschnitt kopieren', 'Copier le lien vers cette section')); b.title = b.getAttribute('aria-label'); }
    lbl(); langListeners.push(lbl);
    b.addEventListener('click', function () {
      var u = new URL(location.href);
      u.hash = sec.id;
      if (lang() === 'fr') u.searchParams.set('lang', 'fr'); else u.searchParams.delete('lang');
      copyText(u.toString()).then(function () {
        b.classList.add('done'); b.innerHTML = icon('check');
        showToast(icon('check') + t('Link kopiert', 'Lien copié'));
        setTimeout(function () { b.classList.remove('done'); b.innerHTML = icon('link'); }, 1800);
      }, function () { location.hash = sec.id; });
    });
    h2.appendChild(b);
  });

  /* ---------- Checklists (saved in this browser) ---------- */
  document.querySelectorAll('.todo[data-key]').forEach(function (list) {
    var k = list.getAttribute('data-key');
    var key = 'isf-todo-' + k;
    var saved = {};
    try { saved = JSON.parse(store.get(key) || '{}'); } catch (e) { saved = {}; }
    var boxes = list.querySelectorAll('input[type=checkbox]');
    var counter = document.querySelector('[data-count-for="' + k + '"]');
    var meter = document.createElement('div');
    meter.className = 'todo-meter';
    meter.setAttribute('aria-hidden', 'true');
    meter.innerHTML = '<span></span>';
    list.parentNode.insertBefore(meter, list);
    var reset = document.createElement('button');
    reset.type = 'button';
    reset.className = 'todo-reset';
    function resetLbl() { reset.innerHTML = icon('refresh') + t('Liste zurücksetzen', 'Réinitialiser la liste'); }
    resetLbl(); langListeners.push(resetLbl);
    list.parentNode.insertBefore(reset, list.nextSibling);
    function update(celebrate) {
      var n = 0; boxes.forEach(function (b) { if (b.checked) n++; });
      if (counter) counter.textContent = n + ' / ' + boxes.length;
      meter.firstChild.style.width = (boxes.length ? n / boxes.length * 100 : 0) + '%';
      meter.classList.toggle('full', n === boxes.length && n > 0);
      reset.hidden = n === 0;
      if (celebrate && n === boxes.length) showToast(icon('party') + t('Alles erledigt – super!', 'Tout est prêt – bravo !'));
    }
    boxes.forEach(function (b, i) {
      b.checked = !!saved[i];
      b.addEventListener('change', function () { saved[i] = b.checked; store.set(key, JSON.stringify(saved)); update(b.checked); });
    });
    reset.addEventListener('click', function () {
      boxes.forEach(function (b) { b.checked = false; });
      saved = {}; store.del(key); update(false);
    });
    update(false);
  });

  /* ---------- FAQ tabs (click + arrow keys) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.faq-tabs [role=tab]'));
  function selectTab(tab, focus) {
    tabs.forEach(function (tb) {
      var sel = tb === tab;
      tb.setAttribute('aria-selected', sel ? 'true' : 'false');
      tb.tabIndex = sel ? 0 : -1;
      document.getElementById(tb.getAttribute('aria-controls')).hidden = !sel;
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
  if (selTab) tabs.forEach(function (tb) { tb.tabIndex = tb === selTab ? 0 : -1; });

  /* ---------- Lightbox gallery for charts / infographics ---------- */
  var zoomImgs = Array.prototype.slice.call(document.querySelectorAll('img[data-zoom]'));
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.setAttribute('role', 'dialog');
  lb.setAttribute('aria-modal', 'true');
  lb.innerHTML = '<span class="lb-count"></span>' +
    '<button type="button" class="lb-close">' + icon('x') + '</button>' +
    '<button type="button" class="lb-prev">' + icon('chevl') + '</button>' +
    '<button type="button" class="lb-next">' + icon('chevr') + '</button>' +
    '<figure><img alt=""><figcaption></figcaption></figure>';
  body.appendChild(lb);
  var lbImg = lb.querySelector('img');
  var lbCap = lb.querySelector('figcaption');
  var lbCount = lb.querySelector('.lb-count');
  var lbIndex = 0, lbReturn = null;
  function lbLabels() {
    lb.querySelector('.lb-close').setAttribute('aria-label', t('Schließen', 'Fermer'));
    lb.querySelector('.lb-prev').setAttribute('aria-label', t('Vorheriges Bild', 'Image précédente'));
    lb.querySelector('.lb-next').setAttribute('aria-label', t('Nächstes Bild', 'Image suivante'));
  }
  lbLabels(); langListeners.push(lbLabels);
  function showImg(i) {
    lbIndex = (i + zoomImgs.length) % zoomImgs.length;
    var img = zoomImgs[lbIndex];
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.alt;
    lbCount.textContent = (lbIndex + 1) + ' / ' + zoomImgs.length;
  }
  function openLightbox(i) {
    lbReturn = document.activeElement;
    showImg(i);
    lb.classList.add('open');
    body.style.overflow = 'hidden';
    lb.querySelector('.lb-close').focus();
  }
  function closeLightbox() {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open');
    body.style.overflow = '';
    if (lbReturn && lbReturn.focus) lbReturn.focus();
  }
  lb.addEventListener('click', function (e) {
    if (e.target.closest('.lb-prev')) { showImg(lbIndex - 1); return; }
    if (e.target.closest('.lb-next')) { showImg(lbIndex + 1); return; }
    if (e.target === lbImg) return;
    closeLightbox();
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
    var wrap = document.createElement('span');
    wrap.className = 'zoom-wrap';
    img.parentNode.insertBefore(wrap, img);
    wrap.appendChild(img);
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    function zl() { img.setAttribute('aria-label', t('Vergrößern: ', 'Agrandir : ') + img.alt); }
    zl(); langListeners.push(zl);
    img.addEventListener('click', function () { openLightbox(i); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
    });
  });
  if (zoomImgs.length < 2) { lb.querySelector('.lb-prev').hidden = true; lb.querySelector('.lb-next').hidden = true; }

  /* ---------- Search (whole guide, current language) ---------- */
  var searchBtn = document.getElementById('searchBtn');
  var dlg = document.createElement('div');
  dlg.className = 'search-dlg';
  dlg.innerHTML = '<div class="search-box" role="dialog" aria-modal="true">' +
    '<div class="search-field">' + icon('search') +
    '<input type="text" enterkeyhint="go" autocomplete="off" spellcheck="false" aria-controls="searchResults">' +
    '<button type="button" class="search-close">' + icon('x') + '</button></div>' +
    '<ul class="search-results" id="searchResults" role="listbox"></ul>' +
    '<div class="search-hint"></div></div>';
  body.appendChild(dlg);
  var sInput = dlg.querySelector('input');
  var sList = dlg.querySelector('.search-results');
  var sHint = dlg.querySelector('.search-hint');
  var sClose = dlg.querySelector('.search-close');
  var index = {};
  var sReturn = null, sSel = 0;

  function textFor(el, l) {
    var c = el.cloneNode(true);
    c.querySelectorAll(l === 'fr' ? '.de' : '.fr').forEach(function (x) { x.remove(); });
    c.querySelectorAll('svg,button,script,.chap-num,.kicker').forEach(function (x) { x.remove(); });
    c.querySelectorAll('h1,h2,h3,h4,h5,p,li,div,td,th,br,summary,figcaption,dt,dd,label,header,figure,small').forEach(function (x) { x.after(' '); });
    return (c.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function buildIndex(l) {
    if (index[l]) return index[l];
    var out = [];
    sections.forEach(function (sec) {
      if (sec.id === 'top' || sec.id === 'inhalt') return;
      var h = sec.querySelector('h2') || sec.querySelector('h3');
      if (!h) return;
      var title = textFor(h, l);
      var kicker = sec.querySelector('.kicker');
      var txt = textFor(sec, l);
      out.push({ id: sec.id, title: title, kicker: kicker ? textFor(kicker, l) : '', text: txt, nt: norm(title), nx: norm(txt) });
    });
    index[l] = out;
    return out;
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function snippet(item, q) {
    var i = q ? item.nx.indexOf(q) : -1;
    if (i < 0) return esc(item.kicker || item.text.slice(0, 110)) + (item.kicker ? '' : '…');
    var start = Math.max(0, i - 50);
    var pre = (start > 0 ? '…' : '') + esc(item.text.slice(start, i));
    var hit = '<mark>' + esc(item.text.slice(i, i + q.length)) + '</mark>';
    var post = esc(item.text.slice(i + q.length, i + q.length + 70)) + '…';
    return pre + hit + post;
  }
  function render() {
    var l = lang();
    var q = norm(sInput.value.trim());
    var items = buildIndex(l);
    var res;
    if (!q) {
      res = items.slice(0, 50).map(function (it) { return { it: it, score: 0 }; });
    } else {
      var words = q.split(/\s+/);
      res = [];
      items.forEach(function (it) {
        var score = 0, ok = true;
        words.forEach(function (w) {
          if (it.nt.indexOf(w) >= 0) score += 10;
          else if (it.nx.indexOf(w) >= 0) score += 1;
          else ok = false;
        });
        if (ok) res.push({ it: it, score: score });
      });
      res.sort(function (a, b) { return b.score - a.score; });
    }
    sSel = 0;
    if (!res.length) {
      sList.innerHTML = '<li class="search-empty">' + esc(t('Keine Treffer für „' + sInput.value + '“', 'Aucun résultat pour « ' + sInput.value + ' »')) + '</li>';
      return;
    }
    var first = q ? q.split(/\s+/)[0] : '';
    sList.innerHTML = res.slice(0, 30).map(function (r, i) {
      return '<li><a href="#' + r.it.id + '" role="option" aria-selected="' + (i === 0) + '">' + icon('right') +
        '<span><b>' + esc(r.it.title) + '</b><small>' + snippet(r.it, first) + '</small></span></a></li>';
    }).join('');
  }
  function moveSel(d) {
    var as = sList.querySelectorAll('a');
    if (!as.length) return;
    sSel = (sSel + d + as.length) % as.length;
    as.forEach(function (a, i) { a.setAttribute('aria-selected', i === sSel ? 'true' : 'false'); });
    as[sSel].scrollIntoView({ block: 'nearest' });
  }
  function sLabels() {
    sInput.placeholder = t('Im Leitfaden suchen … (z. B. Visum, CAF, Wohnung)', 'Rechercher dans le guide … (ex. visa, CAF, logement)');
    sInput.setAttribute('aria-label', t('Im Leitfaden suchen', 'Rechercher dans le guide'));
    sClose.setAttribute('aria-label', t('Schließen', 'Fermer'));
    sHint.textContent = t('↑ ↓ zum Auswählen · Enter zum Öffnen · Esc zum Schließen', '↑ ↓ pour choisir · Entrée pour ouvrir · Échap pour fermer');
    if (dlg.classList.contains('open')) render();
  }
  sLabels(); langListeners.push(sLabels);
  function openSearch() {
    sReturn = document.activeElement;
    closeMenu(); closeDrops();
    dlg.classList.add('open');
    body.style.overflow = 'hidden';
    sInput.value = '';
    render();
    sInput.focus();
  }
  function closeSearch() {
    if (!dlg.classList.contains('open')) return;
    dlg.classList.remove('open');
    body.style.overflow = '';
    if (sReturn && sReturn.focus) sReturn.focus();
  }
  searchBtn.addEventListener('click', openSearch);
  sClose.addEventListener('click', closeSearch);
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) { closeSearch(); return; }
    var a = e.target.closest('.search-results a');
    if (a) {
      e.preventDefault();
      var id = a.getAttribute('href');
      dlg.classList.remove('open');
      body.style.overflow = '';
      revealTarget(id);
      history.pushState(null, '', id);
      var target = document.querySelector(id);
      if (target) { target.scrollIntoView({ behavior: 'smooth' }); target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); }
    }
  });
  sInput.addEventListener('input', render);
  sInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); moveSel(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      var a = sList.querySelectorAll('a')[sSel];
      if (a) a.click();
    }
  });

  /* ---------- Global keys ---------- */
  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable;
    if (e.key === 'Escape') {
      if (dlg.classList.contains('open')) { closeSearch(); return; }
      if (lb.classList.contains('open')) { closeLightbox(); return; }
      var open = document.querySelector('.main-nav li.open');
      closeDrops();
      if (open) open.firstElementChild.focus();
      closeMenu();
      return;
    }
    if (lb.classList.contains('open')) {
      if (e.key === 'ArrowRight') showImg(lbIndex + 1);
      if (e.key === 'ArrowLeft') showImg(lbIndex - 1);
      if (e.key === 'Tab') { /* keep focus inside the lightbox */
        var f = Array.prototype.slice.call(lb.querySelectorAll('button:not([hidden])'));
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
      return;
    }
    if (dlg.classList.contains('open') && e.key === 'Tab') {
      e.preventDefault();
      (document.activeElement === sInput ? sClose : sInput).focus();
      return;
    }
    if (!typing && (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k'))) {
      e.preventDefault();
      openSearch();
    }
  });

  /* ---------- Print: show every accordion ---------- */
  var printOpened = [];
  window.addEventListener('beforeprint', function () {
    printOpened = [];
    document.querySelectorAll('details:not([open])').forEach(function (d) { d.open = true; printOpened.push(d); });
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  });
  window.addEventListener('afterprint', function () {
    printOpened.forEach(function (d) { d.open = false; });
  });
})();
