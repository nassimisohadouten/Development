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

  // 1. Domeinnaam. Canonical, og-tags en structured data staan vast in de HTML met
  //    "https://JOUWDOMEIN.nl". Vervang dat bij livegang in alle bestanden (zoeken en vervangen).
  //    Vangnet: is dat vergeten maar staat het domein wel in site-config.js, dan zet de site het hier goed.
  //    Staat er nergens een domein, dan halen we de canonical weg, zodat Google niet naar een verkeerd adres kijkt.
  var domein = String(c.domein || '').replace(/\/+$/, '');
  var PLACEHOLDER = 'https://JOUWDOMEIN.nl';
  var tags = document.querySelectorAll('link[rel="canonical"], meta[property="og:url"], meta[property="og:image"]');
  for (var t = 0; t < tags.length; t++) {
    var attr = tags[t].tagName === 'LINK' ? 'href' : 'content';
    var val = tags[t].getAttribute(attr) || '';
    if (val.indexOf(PLACEHOLDER) === 0) {
      if (domein) tags[t].setAttribute(attr, domein + val.slice(PLACEHOLDER.length));
      else if (attr === 'href' || tags[t].getAttribute('property') === 'og:url') tags[t].parentNode.removeChild(tags[t]);
    }
  }
  if (domein) {
    var lds = document.querySelectorAll('script[type="application/ld+json"]');
    for (var l = 0; l < lds.length; l++) {
      if (lds[l].textContent.indexOf(PLACEHOLDER) > -1) lds[l].textContent = lds[l].textContent.split(PLACEHOLDER).join(domein);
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
      var sectie = document.getElementById('reviews-sectie');
      if (sectie) sectie.hidden = false;
      lijst.forEach(function (r) {
        var q = document.createElement('blockquote');
        var p = document.createElement('p'); p.textContent = r.tekst;
        var f2 = document.createElement('footer'); f2.textContent = r.naam || '';
        q.appendChild(p); q.appendChild(f2); rv.appendChild(q);
      });
    }
  }
})();

// Aanvraagformulier op afspraak-maken.html: verstuurt de aanvraag als mail via Web3Forms
(function () {
  var form = document.getElementById('afspraak-form');
  if (!form) return;
  var cfg = (window.SELS_CONFIG || {}).formulier || {};
  var status = form.querySelector('.form-status');
  var knop = form.querySelector('button[type="submit"]');
  var klaar = document.getElementById('afspraak-klaar');

  // Geen datum in het verleden
  var datum = form.querySelector('input[type="date"]');
  if (datum) {
    var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    datum.min = d.toISOString().slice(0, 10);
  }

  function melding(tekst, fout) {
    status.textContent = tekst;
    status.classList.toggle('is-fout', !!fout);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) {
      var eerste = form.querySelector(':invalid');
      form.classList.add('is-gecontroleerd');
      melding('Vul de rode velden nog in.', true);
      if (eerste) eerste.focus();
      return;
    }
    if (!cfg.sleutel) {
      melding('Online aanvragen is nog niet ingesteld. Bel of app ons op +31 6 28184086.', true);
      return;
    }
    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    if (data.botcheck) return;                       // spam-robot
    delete data.botcheck;
    if (data.voorkeursdatum) {                       // 2026-12-18 wordt 18-12-2026
      var p = data.voorkeursdatum.split('-'); data.voorkeursdatum = p[2] + '-' + p[1] + '-' + p[0];
    }
    data.access_key = cfg.sleutel;
    data.subject = (cfg.onderwerp || 'Nieuwe afspraakaanvraag') + ': ' + data.naam;
    data.from_name = "Website Sel's Touch";
    data.replyto = data.email;

    knop.disabled = true;
    melding('Bezig met versturen...');
    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { return r.json(); }).then(function (res) {
      if (!res.success) throw new Error(res.message || 'mislukt');
      form.hidden = true;
      if (klaar) { klaar.hidden = false; klaar.focus(); }
    }).catch(function () {
      knop.disabled = false;
      melding('Versturen is niet gelukt. Probeer het opnieuw, of bel of app ons op +31 6 28184086.', true);
    });
  });
})();
