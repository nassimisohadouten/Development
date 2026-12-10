# Sel's Touch: SEO en online boeken

Overdracht van de SEO-optimalisatie (10 december 2026).

## Wat er op de site is gedaan

1. **Vijf nieuwe pagina's per zone**: gezicht, oksels, bikinilijn, benen en mannen. Concurrenten in Tilburg die hoog in Google staan, hebben zulke pagina's. Wie zoekt op "laserontharing oksels Tilburg", komt nu op een pagina die precies daarover gaat, met de prijs erbij.
2. **Titels en omschrijvingen** zijn herschreven op zoekwoorden en met de prijs erin ("vanaf € 20"). Dat levert meer klikken op in Google. Concurrenten beginnen bij € 49 of rekenen trajecten vanaf € 300, dus de lage prijs valt op.
3. **Structured data** (de gegevens die Google leest): bedrijf met adres, coördinaten, werkgebied (Tilburg en omliggende plaatsen), alle prijzen, veelgestelde vragen en een kruimelpad.
4. **Techniek**: vaste canonical-links, een deelafbeelding voor WhatsApp en social media, een sitemap met alle pagina's en de lettertypen lokaal gehost. Dat laadt sneller en scheelt een privacypunt.
5. **Nepreviews weg**: de voorbeeldreviews stonden als tekst op de homepage. Die sectie blijft nu verborgen tot er echte reviews zijn.
6. **Boeken**: op de telefoon staat onderin altijd een balk met de knoppen Afspraak maken, WhatsApp en Bellen. De afspraakpagina is voorbereid op de Salonized-agenda.

## Nog te doen (klant of webbouwer)

### 1. Aanvraagformulier activeren (belangrijk)
Op de pagina Afspraak maken staat een aanvraagformulier. Aanvragen komen als mail binnen via de gratis dienst Web3Forms.
- Ga naar web3forms.com en vul het mailadres van de salon in. Je krijgt een sleutel (Access Key) in de mail.
- Plak die sleutel in `site-config.js` bij `formulier.sleutel`.
- Doe na livegang een testaanvraag en kijk of de mail binnenkomt (controleer ook de spammap).
- Met "Beantwoorden" in de mail stuur je de klant direct een bevestiging.
- Pas ook de link in de Instagram-bio aan naar `https://selstouch.nl/afspraak-maken.html`. De huidige Salonized-link werkt niet.

### 2. Domein en livegang
- Het domein `https://selstouch.nl` staat al in alle bestanden. Laat de hosting `www.selstouch.nl` doorsturen naar `https://selstouch.nl` (301), zodat Google maar één adres ziet.
- Zet de site live en meld hem aan bij Google Search Console. Dien `sitemap.xml` in.
- Test de structured data met de Rich Results Test van Google.

### 3. Google Bedrijfsprofiel (de grootste winst voor lokale vindbaarheid)
- Maak het profiel aan of claim het, met dezelfde naam, hetzelfde adres en telefoonnummer als op de site.
- Hoofdcategorie: Ontharingsdienst of Laserontharingsdienst (kies wat Google aanbiedt), plus Schoonheidssalon.
- Voeg de website, de link naar de Salonized-agenda, foto's van de praktijk en de diensten met prijzen toe.
- Vraag elke tevreden klant om een Google-review. Reviews wegen zwaar mee in Google Maps.

### 4. Daarna
- Zet echte reviews in `site-config.js` (maximaal 3).
- Vul het persoonlijke verhaal van Sel aan op de pagina Over ons. Een gezicht en opleiding achter de praktijk geeft vertrouwen, ook voor Google.
- Laat privacyverklaring en algemene voorwaarden nalezen. Noem Salonized als verwerker.
