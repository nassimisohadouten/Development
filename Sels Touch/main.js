// Mobiel menu openen en sluiten
(function () {
  var btn = document.querySelector('.nav-toggle');
  var nav = document.getElementById('hoofdmenu');
  if (!btn || !nav) return;
  btn.addEventListener('click', function () {
    var open = nav.getAttribute('data-open') === 'true';
    nav.setAttribute('data-open', open ? 'false' : 'true');
    btn.setAttribute('aria-expanded', open ? 'false' : 'true');
    btn.textContent = open ? 'Menu' : 'Sluiten';
  });
})();

// Openingsactie: verbergt de actie-onderdelen automatisch na de einddatum (data-actie-tot)
(function () {
  var items = document.querySelectorAll('[data-actie-tot]');
  var now = new Date();
  for (var i = 0; i < items.length; i++) {
    var einde = new Date(items[i].getAttribute('data-actie-tot') + 'T23:59:59');
    if (now > einde) items[i].hidden = true;
  }
})();

// Entree op de homepage: sluit na een paar seconden, of direct bij klik, toets of "Overslaan"
(function () {
  var root = document.documentElement;
  var splash = document.getElementById('splash');
  if (!splash || !root.classList.contains('splash-on')) return;
  var closing = false;
  function close() {
    if (closing) return;
    closing = true;
    splash.classList.add('leaving');
    root.classList.remove('splash-on');       // de hero-animatie start nu
    window.scrollTo(0, 0);
    setTimeout(function () { splash.hidden = true; }, 1100);
  }
  var timer = setTimeout(close, 3900);
  function now() { clearTimeout(timer); close(); }
  splash.addEventListener('click', now);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') now(); });
})();

// Instellingen uit site-config.js toepassen (domein, boeking, reviews)
(function () {
  var c = window.SELS_CONFIG || {};
  var b = c.boeking || {};

  // 1. Domeinnaam: canonical, og:url en structured data
  var domein = String(c.domein || '').replace(/\/+$/, '');
  if (domein && !document.querySelector('meta[name="robots"][content*="noindex"]')) {
    var pad = location.pathname.split('/').pop();
    if (pad === 'index.html') pad = '';
    var url = domein + '/' + pad;
    var canon = document.querySelector('link[rel="canonical"]');
    if (!canon) { canon = document.createElement('link'); canon.rel = 'canonical'; document.head.appendChild(canon); }
    canon.href = url;
    var og = document.querySelector('meta[property="og:url"]');
    if (!og) { og = document.createElement('meta'); og.setAttribute('property', 'og:url'); document.head.appendChild(og); }
    og.content = url;
    var ld = document.querySelector('script[type="application/ld+json"]');
    if (ld) {
      try {
        var data = JSON.parse(ld.textContent);
        data.url = domein + '/';
        data.image = domein + '/assets/logo-embleem.png';
        ld.textContent = JSON.stringify(data);
      } catch (e) {}
    }
  }

  // 2. Boeking: knoppen "Afspraak maken" en de plugin op afspraak-maken.html
  if (b.knopUrl) {
    var knoppen = document.querySelectorAll('[data-afspraak]');
    for (var i = 0; i < knoppen.length; i++) {
      knoppen[i].href = b.knopUrl;
      if (/^https?:/i.test(b.knopUrl)) { knoppen[i].target = '_blank'; knoppen[i].rel = 'noopener'; }
    }
  }
  var w = document.getElementById('boeking-widget');
  if (w && (b.embedUrl || b.embedCode)) {
    var holder = document.createElement('div');
    holder.className = 'boeking-embed';
    if (b.embedUrl) {
      var f = document.createElement('iframe');
      f.src = b.embedUrl;
      f.title = 'Online afspraak maken';
      f.loading = 'lazy';
      f.style.height = (b.hoogte || 900) + 'px';
      holder.appendChild(f);
    } else {
      holder.innerHTML = b.embedCode;
      var scripts = holder.querySelectorAll('script');   // scripts in innerHTML draaien niet: opnieuw aanmaken
      for (var s = 0; s < scripts.length; s++) {
        var oud = scripts[s], nieuw = document.createElement('script');
        for (var a = 0; a < oud.attributes.length; a++) nieuw.setAttribute(oud.attributes[a].name, oud.attributes[a].value);
        nieuw.text = oud.text;
        oud.parentNode.replaceChild(nieuw, oud);
      }
    }
    var leeg = w.querySelector('[data-boeking-leeg]');
    var alt = w.querySelector('[data-boeking-alt]');
    w.insertBefore(holder, w.firstChild);
    if (leeg) leeg.hidden = true;
    if (alt) alt.hidden = false;
  }

  // 3. Reviews op de homepage
  var rv = document.getElementById('reviews');
  if (rv && Array.isArray(c.reviews)) {
    var lijst = c.reviews.filter(function (r) { return r && r.tekst; }).slice(0, 3);
    if (lijst.length) {
      rv.textContent = '';
      lijst.forEach(function (r) {
        var q = document.createElement('blockquote');
        var p = document.createElement('p'); p.textContent = r.tekst;
        var f2 = document.createElement('footer'); f2.textContent = r.naam || '';
        q.appendChild(p); q.appendChild(f2); rv.appendChild(q);
      });
    }
  }
})();
