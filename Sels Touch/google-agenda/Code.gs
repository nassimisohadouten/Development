/* ==========================================================================
   SEL'S TOUCH: ONLINE AGENDA (Google Apps Script)
   Dit script koppelt de afspraakpagina van de website aan Google Agenda.
   - Alles wat in de agenda staat, is bezet. Daar kan niemand boeken.
   - Een nieuwe boeking komt direct in de agenda.
   - De salon en de klant krijgen allebei een bevestigingsmail.
   Installeren: zie INSTALLATIE.md in deze map.
   ========================================================================== */

var CONFIG = {
  /* Agenda waarin de afspraken komen. Leeg = de hoofdagenda van dit Google-account.
     Andere agenda? Vul de agenda-ID in (Google Agenda, Instellingen, Agenda integreren). */
  AGENDA_ID: '',

  /* Andere agenda's die ook als bezet tellen (bijvoorbeeld een privéagenda). Mag leeg blijven. */
  EXTRA_AGENDAS_BEZET: [],

  /* Openingstijden per dag. 0 = zondag, 1 = maandag ... 6 = zaterdag.
     [] = gesloten. Een pauze? Gebruik twee blokken: [['09:00', '12:30'], ['13:30', '18:00']] */
  OPENINGSTIJDEN: {
    0: [],
    1: [['09:00', '18:00']],
    2: [['09:00', '18:00']],
    3: [['09:00', '18:00']],
    4: [['09:00', '18:00']],
    5: [['09:00', '18:00']],
    6: [['09:00', '17:00']]
  },

  STAP_MINUTEN: 15,          // om de hoeveel minuten een starttijd (09:00, 09:15, ...)
  PAUZE_NA_AFSPRAAK: 10,     // minuten vrij tussen twee afspraken (schoonmaken, ventileren)
  MIN_UREN_VOORAF: 12,       // zo lang van tevoren moet iemand minimaal boeken
  MAX_DAGEN_VOORUIT: 60,     // zo ver vooruit kun je boeken
  MAX_BOEKINGEN_PER_EMAIL_PER_DAG: 3,

  SALON_NAAM: "Sel's Touch",
  SALON_EMAIL: '',           // leeg = het mailadres van dit Google-account
  ADRES: 'Jellinghausstraat 2-5, 5048 AZ Tilburg',
  TELEFOON: '+31 6 28184086',
  WHATSAPP: 'https://wa.me/31628184086',
  WEBSITE: 'https://selstouch.nl'
};

/* ---------- Webadres: de website vraagt hier vrije tijden op en stuurt boekingen ---------- */

function doGet(e) {
  var p = (e && e.parameter) || {};
  try {
    if (p.actie === 'beschikbaarheid') {
      return json_(beschikbaarheid_(p.van, p.tot, minuten_(p.minuten)));
    }
    return json_({ ok: true, naam: CONFIG.SALON_NAAM });
  } catch (err) {
    return json_({ ok: false, code: 'fout', fout: String(err && err.message || err) });
  }
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    return json_(boek_(data));
  } catch (err) {
    return json_({ ok: false, code: 'fout', fout: String(err && err.message || err) });
  }
}

/* Draai deze functie één keer met de knop "Uitvoeren" om toestemming te geven. */
function test() {
  var van = fmtDatum_(new Date());
  var tot = fmtDatum_(new Date(Date.now() + 7 * 864e5));
  Logger.log(JSON.stringify(beschikbaarheid_(van, tot, 30)));
  Logger.log('Mails gaan naar: ' + salonEmail_());
}

/* ---------- Vrije tijden ---------- */

function beschikbaarheid_(van, tot, minuten) {
  var start = parseDatum_(van), eind = parseDatum_(tot);
  var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
  var max = new Date(vandaag); max.setDate(max.getDate() + CONFIG.MAX_DAGEN_VOORUIT);
  if (start < vandaag) start = vandaag;
  if (eind > max) eind = max;
  var dagen = {};
  if (eind < start) return { ok: true, dagen: dagen };
  var grens = new Date(eind); grens.setDate(grens.getDate() + 1);
  if (grens - start > 45 * 864e5) throw new Error('Periode te lang');

  var bezet = bezet_(start, grens);
  for (var d = new Date(start); d < grens; d.setDate(d.getDate() + 1)) {
    var tijden = tijdenVoorDag_(new Date(d), minuten, bezet);
    if (tijden.length) dagen[fmtDatum_(d)] = tijden;
  }
  return { ok: true, dagen: dagen };
}

function tijdenVoorDag_(dag, minuten, bezet) {
  var blokken = CONFIG.OPENINGSTIJDEN[dag.getDay()] || [];
  var vroegst = Date.now() + CONFIG.MIN_UREN_VOORAF * 36e5;
  var pauze = CONFIG.PAUZE_NA_AFSPRAAK * 6e4, stap = CONFIG.STAP_MINUTEN * 6e4, duur = minuten * 6e4;
  var uit = [];
  blokken.forEach(function (blok) {
    var open = opTijd_(dag, blok[0]).getTime(), dicht = opTijd_(dag, blok[1]).getTime();
    for (var s = open; s + duur <= dicht; s += stap) {
      if (s < vroegst) continue;
      var e = s + duur;
      var vrij = bezet.every(function (b) { return b.e + pauze <= s || b.s >= e + pauze; });
      if (vrij) uit.push(fmtTijd_(new Date(s)));
    }
  });
  return uit;
}

function bezet_(van, tot) {
  var lijst = [];
  agendas_().forEach(function (agenda) {
    agenda.getEvents(van, tot).forEach(function (ev) {
      try { if (String(ev.getMyStatus()) === 'NO') return; } catch (x) {}   // afgewezen uitnodiging telt niet
      lijst.push({ s: ev.getStartTime().getTime(), e: ev.getEndTime().getTime() });
    });
  });
  return lijst;
}

/* ---------- Boeken ---------- */

function boek_(data) {
  if (data.website) return { ok: true };                       // spam-robot (verborgen veld ingevuld)
  var naam = schoon_(data.naam, 80), tel = schoon_(data.telefoon, 30), mail = schoon_(data.email, 120);
  var opm = schoon_(data.opmerking, 1000);
  var diensten = (Array.isArray(data.diensten) ? data.diensten : []).map(function (x) { return schoon_(x, 80); }).filter(String).slice(0, 12);
  var totaal = Math.max(0, Math.min(10000, parseInt(data.totaal, 10) || 0));
  if (!naam || !tel || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail) || !diensten.length || !/^\d{2}:\d{2}$/.test(data.tijd || '')) {
    return { ok: false, code: 'gegevens' };
  }
  var minuten = minuten_(data.minuten);
  var dag = parseDatum_(data.datum);

  var cache = CacheService.getScriptCache(), sleutel = 'boek_' + mail.toLowerCase();
  var aantal = parseInt(cache.get(sleutel) || '0', 10);
  if (aantal >= CONFIG.MAX_BOEKINGEN_PER_EMAIL_PER_DAG) return { ok: false, code: 'limiet' };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  var start, eind;
  try {
    var dagEind = new Date(dag); dagEind.setDate(dagEind.getDate() + 1);
    var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
    if ((dag - vandaag) / 864e5 > CONFIG.MAX_DAGEN_VOORUIT) return { ok: false, code: 'bezet' };
    if (tijdenVoorDag_(dag, minuten, bezet_(dag, dagEind)).indexOf(data.tijd) === -1) return { ok: false, code: 'bezet' };
    start = opTijd_(dag, data.tijd);
    eind = new Date(start.getTime() + minuten * 6e4);
    agenda_().createEvent('Laser: ' + naam + ' (' + diensten.join(', ') + ')', start, eind, {
      location: CONFIG.ADRES,
      description: [
        'Online geboekt via ' + CONFIG.WEBSITE,
        '',
        'Naam: ' + naam,
        'Telefoon: ' + tel,
        'E-mail: ' + mail,
        'Behandeling: ' + diensten.join(', '),
        'Duur: ' + minuten + ' minuten',
        'Totaal volgens website: € ' + totaal + ',- (betalen in de salon)',
        opm ? '\nOpmerking: ' + opm : ''
      ].join('\n')
    });
  } finally {
    lock.releaseLock();
  }
  cache.put(sleutel, String(aantal + 1), 86400);

  var wanneer = datumTekst_(start) + ' om ' + fmtTijd_(start) + ' uur';
  var info = { naam: naam, tel: tel, mail: mail, diensten: diensten, minuten: minuten, totaal: totaal, opm: opm, wanneer: wanneer };
  try { mailSalon_(info); } catch (x) { console.error(x); }
  try { mailKlant_(info); } catch (x) { console.error(x); }
  return { ok: true, wanneer: wanneer };
}

/* ---------- Mails ---------- */

function mailSalon_(i) {
  var rijen = [['Naam', i.naam], ['Telefoon', i.tel], ['E-mail', i.mail], ['Wanneer', i.wanneer],
               ['Behandeling', i.diensten.join(', ')], ['Duur', i.minuten + ' minuten'],
               ['Totaal', '€ ' + i.totaal + ',- (betalen in de salon)']];
  if (i.opm) rijen.push(['Opmerking', i.opm]);
  MailApp.sendEmail({
    to: salonEmail_(),
    replyTo: i.mail,
    name: 'Website ' + CONFIG.SALON_NAAM,
    subject: 'Nieuwe afspraak: ' + i.naam + ', ' + i.wanneer,
    htmlBody: kader_('Nieuwe afspraak via de website',
      '<p>De afspraak staat al in je Google Agenda.</p>' + tabel_(rijen) +
      '<p style="color:#6E6050">Met "Beantwoorden" mail je de klant direct.</p>')
  });
}

function mailKlant_(i) {
  var rijen = [['Wanneer', i.wanneer], ['Behandeling', i.diensten.join(', ')],
               ['Duur', 'ongeveer ' + i.minuten + ' minuten'], ['Totaal', '€ ' + i.totaal + ',-'],
               ['Adres', CONFIG.ADRES]];
  MailApp.sendEmail({
    to: i.mail,
    replyTo: salonEmail_(),
    name: CONFIG.SALON_NAAM,
    subject: 'Je afspraak bij ' + CONFIG.SALON_NAAM + ': ' + i.wanneer,
    htmlBody: kader_('Je afspraak staat vast',
      '<p>Hoi ' + esc_(i.naam.split(' ')[0]) + ',</p><p>Bedankt voor je boeking. We zien je graag op:</p>' + tabel_(rijen) +
      '<p><strong>Betalen doe je in de salon.</strong></p>' +
      '<p><strong>Voorbereiding:</strong> scheer het gebied een dag van tevoren, kom zonder crème of make-up op de te behandelen huid en vermijd zon en zonnebank.</p>' +
      '<p>Verplaatsen of annuleren kan tot 24 uur van tevoren. Bel <a href="tel:' + CONFIG.TELEFOON.replace(/\s/g, '') + '">' + CONFIG.TELEFOON + '</a> of stuur een <a href="' + CONFIG.WHATSAPP + '">WhatsApp-bericht</a>.</p>' +
      '<p><a href="https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(CONFIG.ADRES) + '">Route plannen</a></p>' +
      '<p>Tot dan!<br>' + esc_(CONFIG.SALON_NAAM) + '</p>')
  });
}

function kader_(titel, inhoud) {
  return '<div style="background:#F4ECE2;padding:24px;font-family:Helvetica,Arial,sans-serif;color:#4A3E32;font-size:15px;line-height:1.6">' +
    '<div style="max-width:560px;margin:0 auto;background:#fff;padding:28px;border:1px solid #E1D6C7">' +
    '<h1 style="font-family:Georgia,serif;font-weight:normal;color:#7A6853;font-size:26px;margin:0 0 16px">' + esc_(titel) + '</h1>' +
    inhoud + '</div></div>';
}

function tabel_(rijen) {
  return '<table style="border-collapse:collapse;width:100%;margin:12px 0 18px">' + rijen.map(function (r) {
    return '<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #EBE1D4;color:#7A6853;white-space:nowrap;vertical-align:top">' + esc_(r[0]) +
      '</td><td style="padding:8px 0;border-bottom:1px solid #EBE1D4">' + esc_(r[1]).replace(/\n/g, '<br>') + '</td></tr>';
  }).join('') + '</table>';
}

/* ---------- Hulpjes ---------- */

function agenda_() { return CONFIG.AGENDA_ID ? CalendarApp.getCalendarById(CONFIG.AGENDA_ID) : CalendarApp.getDefaultCalendar(); }
function agendas_() {
  var lijst = [agenda_()];
  (CONFIG.EXTRA_AGENDAS_BEZET || []).forEach(function (id) { var a = CalendarApp.getCalendarById(id); if (a) lijst.push(a); });
  return lijst;
}
function salonEmail_() { return CONFIG.SALON_EMAIL || Session.getEffectiveUser().getEmail(); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function minuten_(m) { m = parseInt(m, 10); if (!(m >= 10 && m <= 240)) throw new Error('Ongeldige duur'); return m; }
function parseDatum_(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
  if (!m) throw new Error('Ongeldige datum');
  return new Date(+m[1], +m[2] - 1, +m[3]);
}
function opTijd_(dag, hhmm) { var t = hhmm.split(':'); return new Date(dag.getFullYear(), dag.getMonth(), dag.getDate(), +t[0], +t[1]); }
function twee_(n) { return (n < 10 ? '0' : '') + n; }
function fmtDatum_(d) { return d.getFullYear() + '-' + twee_(d.getMonth() + 1) + '-' + twee_(d.getDate()); }
function fmtTijd_(d) { return twee_(d.getHours()) + ':' + twee_(d.getMinutes()); }
function datumTekst_(d) {
  var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var maanden = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  return dagen[d.getDay()] + ' ' + d.getDate() + ' ' + maanden[d.getMonth()] + ' ' + d.getFullYear();
}
function schoon_(s, max) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B-\u001F]/g, '').trim().slice(0, max); }
function esc_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
