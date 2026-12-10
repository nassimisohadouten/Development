/* ==========================================================================
   SEL'S TOUCH: AFSPRAAKWIZARD (alleen op afspraak-maken.html)
   Stap 1 behandeling, stap 2 datum en tijd, stap 3 gegevens, stap 4 bevestigen.
   Vrije tijden komen uit Google Agenda via het script in google-agenda/.
   ========================================================================== */
(function () {
  var root = document.getElementById('wizard');
  if (!root) return;
  var C = window.SELS_CONFIG || {};
  var API = ((C.agenda || {}).url || '').trim();
  var GROEPEN = C.diensten || [];

  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAX_DAGEN = 60;

  var state = { stap: 1, gekozen: [], datum: null, tijd: null, maand: null, cache: {} };
  var $ = function (sel) { return root.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); };
  function el(tag, cls, tekst) { var e = document.createElement(tag); if (cls) e.className = cls; if (tekst != null) e.textContent = tekst; return e; }
  function euro(n) { return '€ ' + n + ',-'; }
  function twee(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + twee(d.getMonth() + 1) + '-' + twee(d.getDate()); }
  function vanIso(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function datumTekst(s) { var d = vanIso(s); return DAGEN[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function totaal() { return state.gekozen.reduce(function (a, x) { return a + x.prijs; }, 0); }
  function minuten() { return state.gekozen.reduce(function (a, x) { return a + x.minuten; }, 0); }
  function duurTekst(m) { return m >= 60 ? Math.floor(m / 60) + ' uur' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; }

  /* ---------- Stap 1: behandelingen ---------- */
  var lijst = $('#wz-diensten');
  GROEPEN.forEach(function (g) {
    var blok = el('div', 'wz-groep');
    blok.appendChild(el('h3', 'wz-groep-titel', g.groep));
    var grid = el('div', 'wz-opties');
    g.items.forEach(function (d) {
      var b = el('button', 'wz-optie');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      b.innerHTML = '<span class="wz-vink" aria-hidden="true"></span><span class="wz-optie-naam"></span><span class="wz-optie-meta"><span class="wz-optie-prijs"></span><span class="wz-optie-duur"></span></span>';
      b.querySelector('.wz-optie-naam').textContent = d.naam;
      b.querySelector('.wz-optie-prijs').textContent = euro(d.prijs);
      b.querySelector('.wz-optie-duur').textContent = duurTekst(d.minuten);
      b.addEventListener('click', function () {
        var i = state.gekozen.indexOf(d);
        if (i > -1) state.gekozen.splice(i, 1); else state.gekozen.push(d);
        b.setAttribute('aria-pressed', i > -1 ? 'false' : 'true');
        state.datum = state.tijd = null;           // andere duur, dus andere vrije tijden
        render();
      });
      grid.appendChild(b);
    });
    blok.appendChild(grid);
    lijst.appendChild(blok);
  });

  /* ---------- Stap 2: kalender en tijden ---------- */
  var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
  var laatste = new Date(vandaag); laatste.setDate(laatste.getDate() + MAX_DAGEN);
  state.maand = new Date(vandaag.getFullYear(), vandaag.getMonth(), 1);

  function laadMaand(cb) {
    var m = minuten(), sleutel = iso(state.maand) + '_' + m;
    if (state.cache[sleutel]) return cb(state.cache[sleutel]);
    var van = new Date(state.maand), tot = new Date(state.maand.getFullYear(), state.maand.getMonth() + 1, 0);
    fetch(API + '?actie=beschikbaarheid&van=' + iso(van) + '&tot=' + iso(tot) + '&minuten=' + m)
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) throw new Error(res.fout || 'fout');
        state.cache[sleutel] = res.dagen || {};
        cb(state.cache[sleutel]);
      })
      .catch(function () { cb(null); });
  }

  function renderKalender() {
    var kal = $('#wz-kal'), tijden = $('#wz-tijden');
    if (!API) {
      kal.innerHTML = '';
      tijden.innerHTML = '';
      $('#wz-geen-agenda').hidden = false;
      return;
    }
    var maand = state.maand;
    $('#wz-maand').textContent = MAANDEN[maand.getMonth()] + ' ' + maand.getFullYear();
    $('#wz-vorige-maand').disabled = maand <= new Date(vandaag.getFullYear(), vandaag.getMonth(), 1);
    $('#wz-volgende-maand').disabled = new Date(maand.getFullYear(), maand.getMonth() + 1, 1) > laatste;
    kal.setAttribute('aria-busy', 'true');
    kal.innerHTML = '';
    teken(null, true);
    laadMaand(function (dagen) {
      if (maand !== state.maand) return;                     // intussen andere maand gekozen
      kal.setAttribute('aria-busy', 'false');
      if (dagen === null) {
        kal.innerHTML = '';
        $('#wz-kal-fout').hidden = false;
        return;
      }
      $('#wz-kal-fout').hidden = true;
      teken(dagen, false);
      renderTijden(dagen);
    });

    function teken(dagen, laden) {
      kal.innerHTML = '';
      ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].forEach(function (n) { kal.appendChild(el('span', 'wz-kal-kop', n)); });
      var eerste = new Date(maand), leeg = (eerste.getDay() + 6) % 7;
      for (var i = 0; i < leeg; i++) kal.appendChild(el('span', 'wz-kal-leeg'));
      var aantal = new Date(maand.getFullYear(), maand.getMonth() + 1, 0).getDate();
      for (var d = 1; d <= aantal; d++) {
        var dag = new Date(maand.getFullYear(), maand.getMonth(), d), sleutel = iso(dag);
        var b = el('button', 'wz-dag', String(d));
        b.type = 'button';
        b.dataset.datum = sleutel;
        var vrij = !laden && dagen && dagen[sleutel] && dagen[sleutel].length;
        b.disabled = !vrij;
        if (laden) b.classList.add('is-laden');
        if (vrij) b.classList.add('is-vrij');
        if (sleutel === state.datum) b.classList.add('is-gekozen');
        if (sleutel === iso(vandaag)) b.classList.add('is-vandaag');
        b.setAttribute('aria-label', datumTekst(sleutel) + (vrij ? ', ' + dagen[sleutel].length + ' tijden vrij' : ', niet beschikbaar'));
        (function (s) {
          b.addEventListener('click', function () { state.datum = s; state.tijd = null; render(); });
        })(sleutel);
        kal.appendChild(b);
      }
    }
  }

  function renderTijden(dagen) {
    var box = $('#wz-tijden');
    box.innerHTML = '';
    if (!state.datum || !dagen[state.datum]) {
      var geen = Object.keys(dagen).length === 0;
      box.appendChild(el('p', 'wz-hint', geen ? 'Deze maand is er geen plek meer. Kijk bij de volgende maand.' : 'Kies een dag in de kalender. Dagen met vrije plekken zijn gemarkeerd.'));
      return;
    }
    box.appendChild(el('h3', 'wz-tijden-titel', 'Vrije tijden op ' + datumTekst(state.datum)));
    var delen = [['Ochtend', '00:00', '12:00'], ['Middag', '12:00', '17:00'], ['Avond', '17:00', '24:00']];
    delen.forEach(function (deel) {
      var tijden = dagen[state.datum].filter(function (t) { return t >= deel[1] && t < deel[2]; });
      if (!tijden.length) return;
      var rij = el('div', 'wz-dagdeel');
      rij.appendChild(el('span', 'wz-dagdeel-naam', deel[0]));
      var grid = el('div', 'wz-tijdgrid');
      tijden.forEach(function (t) {
        var b = el('button', 'wz-tijd', t);
        b.type = 'button';
        b.setAttribute('aria-pressed', t === state.tijd ? 'true' : 'false');
        b.addEventListener('click', function () { state.tijd = t; render(); });
        grid.appendChild(b);
      });
      rij.appendChild(grid);
      box.appendChild(rij);
    });
  }

  $('#wz-vorige-maand').addEventListener('click', function () { state.maand = new Date(state.maand.getFullYear(), state.maand.getMonth() - 1, 1); renderKalender(); });
  $('#wz-volgende-maand').addEventListener('click', function () { state.maand = new Date(state.maand.getFullYear(), state.maand.getMonth() + 1, 1); renderKalender(); });

  /* ---------- Stap 3: gegevens ---------- */
  var form = $('#wz-form');

  /* ---------- Samenvatting en navigatie ---------- */
  function renderSamenvatting() {
    var ul = $('#wz-sum-lijst');
    ul.innerHTML = '';
    if (!state.gekozen.length) ul.appendChild(el('li', 'wz-sum-leeg', 'Nog geen behandeling gekozen'));
    state.gekozen.forEach(function (d) {
      var li = el('li');
      li.appendChild(el('span', '', d.naam));
      li.appendChild(el('span', 'wz-sum-prijs', euro(d.prijs)));
      ul.appendChild(li);
    });
    $('#wz-sum-datum').textContent = state.datum ? datumTekst(state.datum) : 'Nog niet gekozen';
    $('#wz-sum-tijd').textContent = state.tijd ? state.tijd + ' uur' : 'Nog niet gekozen';
    $('#wz-sum-duur').textContent = minuten() ? 'ca. ' + duurTekst(minuten()) : '';
    $('#wz-sum-totaal').textContent = euro(totaal());
    $('#wz-nav-totaal').innerHTML = state.gekozen.length ? '<span>Totaal</span> <strong>' + euro(totaal()) + '</strong>' : '<span>Kies een behandeling</span>';
  }

  function stapGeldig(n) {
    if (n === 1) return state.gekozen.length > 0;
    if (n === 2) return !!(state.datum && state.tijd);
    if (n === 3) return form.checkValidity();
    return true;
  }

  function renderOverzicht() {
    var dl = $('#wz-overzicht');
    dl.innerHTML = '';
    var f = new FormData(form);
    [['Behandeling', state.gekozen.map(function (d) { return d.naam; }).join(', ')],
     ['Datum', state.datum ? datumTekst(state.datum) : ''],
     ['Tijd', state.tijd ? state.tijd + ' uur (ca. ' + duurTekst(minuten()) + ')' : ''],
     ['Naam', f.get('naam')], ['Telefoon', f.get('telefoon')], ['E-mail', f.get('email')],
     ['Opmerking', f.get('opmerking') || 'Geen'],
     ['Totaal', euro(totaal()) + ', te betalen in de salon'],
     ['Adres', "Jellinghausstraat 2-5, 5048 AZ Tilburg"]].forEach(function (r) {
      var rij = el('div', 'wz-rij');
      rij.appendChild(el('dt', '', r[0]));
      rij.appendChild(el('dd', '', r[1]));
      dl.appendChild(rij);
    });
  }

  function render() {
    $$('.wz-panel').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== String(state.stap); });
    $$('.wz-stappen li').forEach(function (li) {
      var n = +li.getAttribute('data-stap');
      li.classList.toggle('is-actief', n === state.stap);
      li.classList.toggle('is-klaar', n < state.stap);
      if (n === state.stap) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    var klaar = state.stap === 'klaar';
    root.classList.toggle('is-klaar', klaar);
    $('#wz-terug').hidden = state.stap === 1 || klaar;
    var verder = $('#wz-verder');
    verder.hidden = klaar;
    verder.textContent = state.stap === 4 ? 'Afspraak bevestigen' : 'Volgende';
    verder.disabled = state.stap !== 3 && !stapGeldig(state.stap);
    renderSamenvatting();
    if (state.stap === 2 && API && state.cache[iso(state.maand) + '_' + minuten()]) renderKalender();
    if (state.stap === 4) renderOverzicht();
  }

  function gaNaar(n) {
    state.stap = n;
    $('#wz-fout').hidden = true;
    render();
    if (n === 2) renderKalender();
    var top = root.getBoundingClientRect().top + window.pageYOffset - 90;
    if (window.pageYOffset > top) window.scrollTo({ top: top, behavior: 'smooth' });
    var kop = root.querySelector('.wz-panel:not([hidden]) h2');
    if (kop) { kop.setAttribute('tabindex', '-1'); kop.focus({ preventScroll: true }); }
  }

  $('#wz-terug').addEventListener('click', function () { if (typeof state.stap === 'number' && state.stap > 1) gaNaar(state.stap - 1); });
  $('#wz-verder').addEventListener('click', function () {
    if (state.stap === 3 && !form.checkValidity()) {
      form.classList.add('is-gecontroleerd');
      var eerste = form.querySelector(':invalid');
      if (eerste) eerste.focus();
      return;
    }
    if (state.stap === 4) return verstuur();
    if (stapGeldig(state.stap)) gaNaar(state.stap + 1);
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); $('#wz-verder').click(); });
  form.addEventListener('input', function () { if (state.stap === 3) render(); });
  $$('.wz-stappen li').forEach(function (li) {
    li.addEventListener('click', function () {
      var n = +li.getAttribute('data-stap');
      if (typeof state.stap === 'number' && n < state.stap) gaNaar(n);
    });
  });

  /* ---------- Versturen ---------- */
  function verstuur() {
    var f = new FormData(form), knop = $('#wz-verder'), fout = $('#wz-fout');
    var data = {
      naam: f.get('naam'), telefoon: f.get('telefoon'), email: f.get('email'), opmerking: f.get('opmerking'),
      website: f.get('website'),
      diensten: state.gekozen.map(function (d) { return d.naam; }),
      minuten: minuten(), totaal: totaal(), datum: state.datum, tijd: state.tijd
    };
    knop.disabled = true;
    knop.textContent = 'Bezig met boeken...';
    fout.hidden = true;
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res.ok) {
          $('#wz-klaar-wanneer').textContent = datumTekst(state.datum) + ' om ' + state.tijd + ' uur';
          $('#wz-klaar-mail').textContent = data.email;
          state.cache = {};
          gaNaar('klaar');
          return;
        }
        if (res.code === 'bezet') {
          state.cache = {}; state.tijd = null;
          gaNaar(2);
          $('#wz-fout').textContent = 'Iemand was je net voor: dit tijdstip is zojuist geboekt. Kies een ander moment.';
          $('#wz-fout').hidden = false;
          return;
        }
        throw new Error(res.code);
      })
      .catch(function (e) {
        knop.disabled = false;
        knop.textContent = 'Afspraak bevestigen';
        fout.textContent = e && e.message === 'limiet'
          ? 'Je hebt vandaag al meerdere afspraken geboekt. Bel of app ons als je nog een afspraak wilt maken.'
          : 'Boeken is niet gelukt. Probeer het opnieuw, of bel of app ons op +31 6 28184086.';
        fout.hidden = false;
      });
  }

  root.classList.add('is-klaar-voor-gebruik');
  render();
})();
