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
  domein: "",

  /* 2. ONLINE AFSPRAAK MAKEN (boekingsplugin)
     Alle knoppen "Afspraak maken" openen de pagina afspraak-maken.html.
     Daar verschijnt de boekingsplugin. Kies één van de drie opties:

     a) embedUrl   – de plugin biedt een link voor een iframe.
                     Voorbeeld: "https://boeken.voorbeeld.nl/sels-touch"
     b) embedCode  – de plugin geeft een stukje code (met <script> en/of <div>).
                     Plak die code tussen de backticks.
     c) knopUrl    – wil je dat alle knoppen direct naar de pagina van de
                     boekingsaanbieder gaan? Vul dan alleen dit veld in.

     Laat je alles leeg, dan ziet de bezoeker de knoppen WhatsApp en Bellen. */
  boeking: {
    embedUrl: "",
    embedCode: ``,
    knopUrl: "",
    hoogte: 900            // hoogte van het iframe in pixels (alleen bij embedUrl)
  },

  /* 3. REVIEWS OP DE HOMEPAGE
     Zolang dit leeg is, staan er voorbeeldreviews. Vul maximaal 3 echte
     reviews in; ze vervangen de voorbeelden automatisch.
     Voorbeeld:
       { tekst: "Rustig, professioneel en fijn ontvangen.", naam: "Anna, Tilburg" }  */
  reviews: [
    // { tekst: "", naam: "" },
  ]
};
