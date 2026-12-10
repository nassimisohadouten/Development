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

  /* 2. ONLINE AGENDA (Google Agenda)
     Plak hier het webadres van het Google Apps Script (zie google-agenda/INSTALLATIE.md).
     Het ziet er zo uit: "https://script.google.com/macros/s/.../exec"
     Zolang dit leeg is, toont de afspraakpagina bij stap 2 de knoppen Bellen en WhatsApp. */
  agenda: {
    url: ""
  },

  /* 3. BEHANDELINGEN IN DE AFSPRAAKWIZARD
     prijs in euro's, minuten = hoeveel tijd de agenda vrijhoudt.
     Pas je prijzen aan? Doe dat ook op tarieven.html.                                     */
  diensten: [
    { groep: "Gezicht", items: [
      { naam: "Bovenlip", prijs: 20, minuten: 15 },
      { naam: "Kin", prijs: 20, minuten: 15 },
      { naam: "Bakkebaarden", prijs: 20, minuten: 15 },
      { naam: "Hals", prijs: 20, minuten: 15 },
      { naam: "Volledig gezicht", prijs: 50, minuten: 30 }
    ]},
    { groep: "Bovenlichaam", items: [
      { naam: "Oksels", prijs: 25, minuten: 15 },
      { naam: "Onderarmen", prijs: 30, minuten: 20 },
      { naam: "Bovenarmen", prijs: 30, minuten: 20 },
      { naam: "Hele armen", prijs: 50, minuten: 30 },
      { naam: "Buik", prijs: 30, minuten: 20 },
      { naam: "Borst", prijs: 30, minuten: 20 },
      { naam: "Rug", prijs: 40, minuten: 30 }
    ]},
    { groep: "Onderlichaam", items: [
      { naam: "Bikinilijn volledig", prijs: 40, minuten: 20 },
      { naam: "Billen", prijs: 30, minuten: 20 },
      { naam: "Onderbenen", prijs: 50, minuten: 30 },
      { naam: "Bovenbenen", prijs: 50, minuten: 30 },
      { naam: "Hele benen", prijs: 80, minuten: 45 }
    ]},
    { groep: "Voordelige combinaties", items: [
      { naam: "Oksels + bikinilijn", prijs: 50, minuten: 30 },
      { naam: "Oksels + hele armen", prijs: 60, minuten: 40 },
      { naam: "Bikinilijn + billen", prijs: 60, minuten: 35 },
      { naam: "Hele benen + bikinilijn", prijs: 100, minuten: 60 }
    ]},
    { groep: "Full body", items: [
      { naam: "Full body, inclusief gezicht", prijs: 150, minuten: 120 }
    ]}
  ],

  /* 4. REVIEWS OP DE HOMEPAGE
     Zolang dit leeg is, staan er voorbeeldreviews. Vul maximaal 3 echte
     reviews in; ze vervangen de voorbeelden automatisch.
     Voorbeeld:
       { tekst: "Rustig, professioneel en fijn ontvangen.", naam: "Anna, Tilburg" }  */
  reviews: [
    // { tekst: "", naam: "" },
  ]
};
