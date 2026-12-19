/* Guide de l'Isfatessien.ne – interactions */
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');

  /* ---------- Language (DE default, FR via switch) ---------- */
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var titles = {
    de: "Leitfaden für Isfatessien.ne – Studierende aus Nicht-EU-Ländern | ISFATES-DFHI",
    fr: "Guide de l'Isfatessien.ne – Étudiant·e·s hors UE | ISFATES-DFHI"
  };
  function setLang(lang, save) {
    if (lang !== 'fr') lang = 'de';
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang);
    document.title = titles[lang];
    var t = document.getElementById('langToggle');
    if (t) {
      t.setAttribute('aria-checked', lang === 'fr' ? 'true' : 'false');
      t.setAttribute('aria-label', lang === 'fr' ? 'Passer en allemand' : 'Auf Französisch umschalten');
    }
    if (save) store.set('isf-lang', lang);
  }
  var params = new URLSearchParams(location.search);
  setLang(params.get('lang') || store.get('isf-lang') || 'de', false);

  document.getElementById('langToggle').addEventListener('click', function () {
    setLang(root.getAttribute('data-lang') === 'de' ? 'fr' : 'de', true);
  });
  document.querySelectorAll('[data-set-lang]').forEach(function (el) {
    el.addEventListener('click', function () { setLang(el.getAttribute('data-set-lang'), true); });
  });

  /* ---------- Navigation ---------- */
  var body = document.body;
  var menuBtn = document.getElementById('menuBtn');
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
      document.querySelectorAll('.main-nav li.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
      if (!was) { li.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.main-nav')) {
      document.querySelectorAll('.main-nav li.open').forEach(function (o) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('.main-nav li.open').forEach(function (o) { o.classList.remove('open'); });
      body.classList.remove('nav-open');
      closeLightbox();
    }
  });
  document.querySelectorAll('.main-nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      body.classList.remove('nav-open');
      menuBtn.setAttribute('aria-expanded', 'false');
      document.querySelectorAll('.main-nav li.open').forEach(function (o) { o.classList.remove('open'); });
    });
  });

  /* ---------- Scroll: progress, back to top, active link ---------- */
  var bar = document.querySelector('.progress');
  var toTop = document.querySelector('.to-top');
  var sections = Array.prototype.slice.call(document.querySelectorAll('section[id]'));
  var links = {};
  document.querySelectorAll('.dropdown a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var ticking = false;
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
    toTop.classList.toggle('show', h.scrollTop > 700);
    var current = null;
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top < 140) current = sections[i].id; else break;
    }
    Object.keys(links).forEach(function (k) { links[k].classList.toggle('active', k === current); });
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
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

  /* ---------- Checklists (saved in this browser) ---------- */
  document.querySelectorAll('.todo[data-key]').forEach(function (list) {
    var key = 'isf-todo-' + list.getAttribute('data-key');
    var saved = {};
    try { saved = JSON.parse(store.get(key) || '{}'); } catch (e) { saved = {}; }
    var boxes = list.querySelectorAll('input[type=checkbox]');
    var counter = document.querySelector('[data-count-for="' + list.getAttribute('data-key') + '"]');
    function update() {
      var n = 0; boxes.forEach(function (b) { if (b.checked) n++; });
      if (counter) counter.textContent = n + ' / ' + boxes.length;
    }
    boxes.forEach(function (b, i) {
      b.checked = !!saved[i];
      b.addEventListener('change', function () { saved[i] = b.checked; store.set(key, JSON.stringify(saved)); update(); });
    });
    update();
  });

  /* ---------- FAQ tabs ---------- */
  var tabs = document.querySelectorAll('.faq-tabs [role=tab]');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t) {
        var sel = t === tab;
        t.setAttribute('aria-selected', sel ? 'true' : 'false');
        document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
      });
    });
  });

  /* ---------- Lightbox for charts / infographics ---------- */
  var lb = document.createElement('div');
  lb.className = 'lightbox';
  lb.innerHTML = '<button type="button" aria-label="Close">✕</button><img alt="">';
  body.appendChild(lb);
  var lbImg = lb.querySelector('img');
  function closeLightbox() { lb.classList.remove('open'); }
  lb.addEventListener('click', closeLightbox);
  document.querySelectorAll('[data-zoom]').forEach(function (img) {
    img.addEventListener('click', function () {
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lb.classList.add('open');
    });
  });
})();
