# Online agenda koppelen (Google Agenda)

De afspraakpagina haalt vrije tijden uit Google Agenda en zet nieuwe boekingen er direct in.
Alles wat in de agenda staat (een klant, een tandartsafspraak, een vrije dag) is bezet. Daar kan niemand boeken.
Kosten: gratis. Tijd: ongeveer 10 minuten.

## Wat je nodig hebt
- Het Google-account van de salon (de agenda waarin je werkt).
- De twee bestanden in deze map: `Code.gs` en `appsscript.json`.

## Stap 1. Project aanmaken
1. Log in met het Google-account van de salon en ga naar https://script.google.com.
2. Klik op **Nieuw project**. Geef het de naam `Sels Touch agenda`.
3. Verwijder de voorbeeldcode in `Code.gs` en plak de volledige inhoud van `Code.gs` uit deze map.
4. Klik links op het tandwiel (**Projectinstellingen**) en zet een vinkje bij **Manifestbestand appsscript.json weergeven in editor**.
5. Zet daar ook de tijdzone op **(GMT+01:00) Amsterdam**.
6. Ga terug naar de editor, open `appsscript.json` en vervang de inhoud door die van `appsscript.json` uit deze map.
7. Klik op opslaan (het diskette-icoon).

## Stap 2. Instellingen controleren
Bovenaan `Code.gs` staat `CONFIG`. Controleer vooral:
- **OPENINGSTIJDEN**: per dag van de week. `[]` betekent gesloten. Een lunchpauze kan met twee blokken.
- **PAUZE_NA_AFSPRAAK**: minuten tussen twee afspraken (nu 10).
- **MIN_UREN_VOORAF**: hoe kort van tevoren iemand nog mag boeken (nu 12 uur).
- **MAX_DAGEN_VOORUIT**: hoe ver vooruit (nu 60 dagen).
- **AGENDA_ID**: leeg laten als de afspraken in de hoofdagenda moeten. Een aparte agenda? Vul de agenda-ID in (Google Agenda, Instellingen, de agenda, Agenda integreren).
- **EXTRA_AGENDAS_BEZET**: andere agenda's die ook als bezet tellen, zoals een privéagenda.
- **SALON_EMAIL**: leeg betekent dat meldingen naar het Google-account zelf gaan.

## Stap 3. Toestemming geven
1. Kies bovenin bij de functies **test** en klik op **Uitvoeren**.
2. Google vraagt om toestemming. Kies het salonaccount.
3. Zie je "Google heeft deze app niet geverifieerd"? Klik op **Geavanceerd** en dan op **Naar Sels Touch agenda (onveilig)**. Dat is normaal voor een eigen script.
4. Geef toestemming voor Agenda en Mail.
5. Onderin verschijnt een logboek met vrije tijden. Dan werkt het.

## Stap 4. Als web-app publiceren
1. Klik rechtsboven op **Implementeren** en dan **Nieuwe implementatie**.
2. Klik op het tandwiel bij "Type selecteren" en kies **Web-app**.
3. Vul in:
   - Beschrijving: `Website`
   - Uitvoeren als: **Ik**
   - Wie heeft toegang: **Iedereen**
4. Klik op **Implementeren** en kopieer de **URL van de web-app**. Die eindigt op `/exec`.

## Stap 5. Website koppelen
1. Open `site-config.js` in de hoofdmap van de website.
2. Plak de URL bij `agenda.url`, bijvoorbeeld:
   ```js
   agenda: {
     url: "https://script.google.com/macros/s/AKfy.../exec"
   },
   ```
3. Upload `site-config.js` opnieuw naar de hosting.
4. Doe een testboeking. Controleer of de afspraak in Google Agenda staat en of beide mails binnenkomen (kijk ook in de spammap). Verwijder daarna de testafspraak uit de agenda; dat moment is dan weer vrij.

## Later iets aanpassen
- **Prijzen of behandelduur**: in `site-config.js` bij `diensten`. Pas prijzen ook aan op `tarieven.html`.
- **Openingstijden of regels**: in `Code.gs` op script.google.com. Daarna altijd: **Implementeren**, **Implementaties beheren**, het potloodje, bij Versie **Nieuwe versie**, **Implementeren**. Zo blijft de URL hetzelfde.
- **Een dag vrij of een blok niet beschikbaar**: zet gewoon een afspraak in Google Agenda. Een afspraak die de hele dag duurt, blokkeert de hele dag.

## Goed om te weten
- Elke afspraak in de agenda blokkeert. Alleen uitnodigingen die je hebt afgewezen tellen niet mee.
- Iemand kan maximaal 3 keer per dag boeken met hetzelfde mailadres (tegen misbruik).
- Boeken twee mensen tegelijk hetzelfde moment, dan krijgt de tweede de melding dat het moment net is geboekt en kiest een ander tijdstip.
- Annuleren of verplaatsen gaat via telefoon of WhatsApp. Verwijder of verplaats de afspraak dan zelf in Google Agenda.
