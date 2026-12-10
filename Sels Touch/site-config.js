/* ==========================================================================
   SEL'S TOUCH – INSTELLINGEN
   Dit is het enige bestand dat de webbouwer of eigenaar hoeft aan te passen.
   Alles hieronder werkt zonder de HTML aan te raken.
   ========================================================================== */
window.SELS_CONFIG = {

  /* 1. DOMEINNAAM
     Vul de volledige domeinnaam in, zonder slash aan het eind.
     De site zet hiermee zelf de canonical-link, og:url en de url in de
     structured data (JSON-LD) goed.
     Voorbeeld: "https://www.selstouch.nl"                                    */
  domein: "https://selstouch.nl",

  /* 2. ONLINE AFSPRAAK MAKEN (boekingsplugin)
     Alle knoppen "Afspraak maken" openen de pagina afspraak-maken.html.
     Daar verschijnt de boekingsplugin. Kies één van de drie opties:

     a) embedUrl   – de plugin biedt een link voor een iframe.
                     Voorbeeld: "https://boeken.voorbeeld.nl/sels-touch"
     b) embedCode  – de plugin geeft een stukje code (met <script> en/of <div>).
                     Plak die code tussen de backticks.
     c) knopUrl    – wil je dat alle knoppen direct naar de pagina van de
                     boekingsaanbieder gaan? Vul dan alleen dit veld in.

     Laat je alles leeg, dan ziet de bezoeker de knoppen WhatsApp en Bellen.

     SALONIZED (het boekingssysteem van Sel's Touch)
     Zet de link naar de online agenda bij embedUrl. Dan staat de agenda
     direct op de pagina afspraak-maken.html en blijft de klant op de site.
     De link vind je in Salonized onder Instellingen, Online boeken, Widget.
     Hij ziet er zo uit: "https://NAAM.salonized.com/widget_bookings/new"
     Let op: zonder "www." ervoor, anders geeft de browser een
     beveiligingsfout. Open de link eerst zelf om te testen.              */
  boeking: {
    embedUrl: "",
    embedCode: ``,
    knopUrl: "",
    hoogte: 900            // hoogte van het iframe in pixels (alleen bij embedUrl)
  },

  /* 3. AANVRAAGFORMULIER (pagina afspraak-maken.html)
     Aanvragen komen als mail binnen via de gratis dienst Web3Forms.
     Zo regel je de sleutel (eenmalig, 1 minuut):
       a) Ga naar web3forms.com en vul het mailadres van de salon in.
       b) Je krijgt een "Access Key" in de mail. Plak die hieronder.
     De mail komt binnen op het adres van stap a. Met "Beantwoorden"
     mail je de klant direct terug.
     Staat er een link bij boeking (hierboven) ingevuld, dan verschijnt die
     agenda in plaats van dit formulier.                                      */
  formulier: {
    sleutel: "",
    onderwerp: "Nieuwe afspraakaanvraag via selstouch.nl"
  },

  /* 4. REVIEWS OP DE HOMEPAGE
     Zolang dit leeg is, staan er voorbeeldreviews. Vul maximaal 3 echte
     reviews in; ze vervangen de voorbeelden automatisch.
     Voorbeeld:
       { tekst: "Rustig, professioneel en fijn ontvangen.", naam: "Anna, Tilburg" }  */
  reviews: [
    // { tekst: "", naam: "" },
  ]
};
