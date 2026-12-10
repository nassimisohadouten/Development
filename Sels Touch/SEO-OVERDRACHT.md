# Sel's Touch: SEO en online boeken

Overdracht van de SEO-optimalisatie (10 december 2026).

## Wat er op de site is gedaan

1. **Vijf nieuwe pagina's per zone**: gezicht, oksels, bikinilijn, benen en mannen. Concurrenten in Tilburg die hoog in Google staan, hebben zulke pagina's. Wie zoekt op "laserontharing oksels Tilburg", komt nu op een pagina die precies daarover gaat, met de prijs erbij.
2. **Titels en omschrijvingen** zijn herschreven op zoekwoorden en met de prijs erin ("vanaf € 20"). Dat levert meer klikken op in Google. Concurrenten beginnen bij € 49 of rekenen trajecten vanaf € 300, dus de lage prijs valt op.
3. **Structured data** (de gegevens die Google leest): bedrijf met adres, coördinaten, werkgebied (Tilburg en omliggende plaatsen), alle prijzen, veelgestelde vragen en een kruimelpad.
4. **Techniek**: vaste canonical-links, een deelafbeelding voor WhatsApp en social media, een sitemap met alle pagina's en de lettertypen lokaal gehost. Dat laadt sneller en scheelt een privacypunt.
5. **Nepreviews weg**: de voorbeeldreviews stonden als tekst op de homepage. Die sectie blijft nu verborgen tot er echte reviews zijn.
6. **Boeken**: op de telefoon staat onderin altijd een balk met de knoppen Afspraak maken, WhatsApp en Bellen. De afspraakpagina is een boekingswizard die werkt met Google Agenda.

## Nog te doen (klant of webbouwer)

### 1. Online agenda koppelen (belangrijk)
Op de pagina Afspraak maken staat een boekingswizard in 4 stappen: behandeling (met prijs), datum en tijd, gegevens, bevestigen. De vrije tijden komen uit Google Agenda: alles wat in de agenda staat, is bezet. Een boeking komt direct in de agenda en salon en klant krijgen een mail. Betalen gebeurt in de salon.
- Volg de stappen in `google-agenda/INSTALLATIE.md` (ongeveer 10 minuten, gratis).
- Plak het webadres dat je krijgt in `site-config.js` bij `agenda.url`.
- Controleer de openingstijden in `Code.gs` en de behandelduur per zone in `site-config.js`.
- Doe na livegang een testboeking en kijk of de afspraak in de agenda staat en de mail binnenkomt.
- Pas ook de link in de Instagram-bio aan naar `https://selstouch.nl/afspraak-maken.html`. De huidige Salonized-link werkt niet.

### 2. Domein en livegang
- Het domein `https://selstouch.nl` staat al in alle bestanden. Laat de hosting `www.selstouch.nl` doorsturen naar `https://selstouch.nl` (301), zodat Google maar één adres ziet.
- Zet de site live en meld hem aan bij Google Search Console. Dien `sitemap.xml` in.
- Test de structured data met de Rich Results Test van Google.

### 3. Google Bedrijfsprofiel (de grootste winst voor lokale vindbaarheid)
- Maak het profiel aan of claim het, met dezelfde naam, hetzelfde adres en telefoonnummer als op de site.
- Hoofdcategorie: Ontharingsdienst of Laserontharingsdienst (kies wat Google aanbiedt), plus Schoonheidssalon.
- Voeg de website, de afspraaklink (https://selstouch.nl/afspraak-maken.html), foto's van de praktijk en de diensten met prijzen toe.
- Vraag elke tevreden klant om een Google-review. Reviews wegen zwaar mee in Google Maps.

### 4. Daarna
- Zet echte reviews in `site-config.js` (maximaal 3).
- Vul het persoonlijke verhaal van Sel aan op de pagina Over ons. Een gezicht en opleiding achter de praktijk geeft vertrouwen, ook voor Google.
- Laat privacyverklaring en algemene voorwaarden nalezen. Google (Agenda en Gmail) staat al als verwerker genoemd.
