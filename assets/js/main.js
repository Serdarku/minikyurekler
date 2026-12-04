/* Minik Yürekler Anaokulu — ana script
   Bağımlılık yok. Mobil menü, görünürlük animasyonu, çerez onayı ve galeri ışık kutusu. */
(function () {
  'use strict';

  var GA_ID = 'G-DWS4EB30KF';
  var CONSENT_KEY = 'mk-cerez-onayi';

  /* ---------- 1. Mobil menü ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', String(open));
    menu.setAttribute('data-open', String(open));
    document.body.classList.toggle('menu-open', open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });

    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });

    // Masaüstüne geçilince menüyü kapat
    var mq = window.matchMedia('(min-width: 861px)');
    var onChange = function (ev) { if (ev.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* ---------- 2. Sabit menü gölgesi ---------- */
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- 3. Görünürlük animasyonu ---------- */
  var revealItems = document.querySelectorAll('.reveal');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealItems.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(revealItems, function (el) {
        el.classList.add('is-visible');
      });
    } else {
      var revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });

      Array.prototype.forEach.call(revealItems, function (el, i) {
        el.style.transitionDelay = Math.min(i % 4, 3) * 70 + 'ms';
        revealObserver.observe(el);
      });
    }
  }

  /* ---------- 4. Aktif bölümü menüde işaretle ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__links a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    var map = {};
    navLinks.forEach(function (link) {
      map[link.getAttribute('href').slice(1)] = link;
    });

    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (l) { l.removeAttribute('aria-current'); });
        var link = map[entry.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    Object.keys(map).forEach(function (id) {
      var el = document.getElementById(id);
      if (el) sectionObserver.observe(el);
    });
  }

  /* ---------- 5. Yıl ---------- */
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 6. Çerez onayı ve Google Analytics ----------
     Analitik betiği yalnızca "Kabul et" seçildiğinde yüklenir.
     "Sadece gerekli" seçilirse hiçbir ölçümleme çerezi oluşmaz. */
  var consentEl = null;
  var gaLoaded = false;

  function readConsent() {
    try { return window.localStorage.getItem(CONSENT_KEY); } catch (e) { return null; }
  }

  function saveConsent(value) {
    try { window.localStorage.setItem(CONSENT_KEY, value); } catch (e) { /* gizli mod */ }
  }

  function loadAnalytics() {
    if (gaLoaded) return;
    gaLoaded = true;
    window['ga-disable-' + GA_ID] = false;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }

  function denyAnalytics() {
    window['ga-disable-' + GA_ID] = true;
  }

  function hideConsent() {
    if (!consentEl) return;
    consentEl.classList.remove('is-open');
    document.body.classList.remove('consent-open');
    window.setTimeout(function () {
      if (consentEl) consentEl.hidden = true;
    }, 250);
  }

  function showConsent() {
    if (!consentEl) {
      consentEl = document.createElement('div');
      consentEl.className = 'consent';
      consentEl.setAttribute('role', 'region');
      consentEl.setAttribute('aria-label', 'Çerez bildirimi');
      consentEl.innerHTML =
        '<div class="consent__inner">' +
          '<p><strong>Çerez tercihiniz.</strong> Sitemizde yalnızca siz onay verirseniz Google Analytics ile anonim ziyaret istatistikleri toplanır. ' +
          'Ayrıntılar: <a href="/gizlilik.html">Gizlilik ve KVKK</a>.</p>' +
          '<div class="consent__actions">' +
            '<button type="button" class="btn btn--outline btn--sm" data-consent="gerekli">Sadece gerekli</button>' +
            '<button type="button" class="btn btn--navy btn--sm" data-consent="kabul">Kabul et</button>' +
          '</div>' +
        '</div>';

      consentEl.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-consent]');
        if (!btn) return;
        var value = btn.getAttribute('data-consent');
        saveConsent(value);
        if (value === 'kabul') loadAnalytics();
        else denyAnalytics();
        hideConsent();
      });

      document.body.appendChild(consentEl);
    }

    consentEl.hidden = false;
    document.body.classList.add('consent-open');
    // Yeniden akış zorlanır ki geçiş animasyonu çalışsın
    void consentEl.offsetHeight;
    consentEl.classList.add('is-open');
  }

  // Daha önce verilen karar
  var savedConsent = readConsent();
  if (savedConsent === 'kabul') loadAnalytics();
  else if (savedConsent === 'gerekli') denyAnalytics();
  else showConsent();

  // Alt bilgideki "Çerez tercihleri" düğmesi
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-open-consent]')) return;
    e.preventDefault();
    showConsent();
  });

  /* ---------- 7. Galeri ışık kutusu ---------- */
  var gallery = document.querySelector('.gallery');
  if (gallery && typeof HTMLDialogElement === 'function') {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', 'Görsel önizleme');
    dlg.innerHTML =
      '<figure>' +
        '<img alt="" decoding="async">' +
        '<figcaption></figcaption>' +
      '</figure>' +
      '<button type="button" class="lightbox__close" aria-label="Kapat">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button>';

    var dlgImg = dlg.querySelector('img');
    var dlgCap = dlg.querySelector('figcaption');

    gallery.addEventListener('click', function (e) {
      var link = e.target.closest('a[href]');
      if (!link) return;
      var thumb = link.querySelector('img');
      if (!thumb) return;
      e.preventDefault();
      dlgImg.src = link.getAttribute('href');
      dlgImg.alt = thumb.alt;
      dlgCap.textContent = thumb.alt;
      dlg.showModal();
    });

    dlg.addEventListener('click', function (e) {
      // Arka plana veya kapat düğmesine tıklama
      if (e.target === dlg || e.target.closest('.lightbox__close')) dlg.close();
    });

    dlg.addEventListener('close', function () {
      dlgImg.removeAttribute('src');
    });

    document.body.appendChild(dlg);
  }
})();
