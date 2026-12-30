# Groningen in 1650

Loop, rijd paard of vlieg door Groningen rond 1650, in de browser. De hele stad binnen de wallen is te bezoeken, opgebouwd uit de stadsplattegronden van Egbert Haubois (rond 1643) en Joan Blaeu (rond 1649) en het stratennet van nu.

## Starten

De pagina moet via een webserver openen; dubbelklikken op `index.html` werkt niet. Met [Node.js](https://nodejs.org) geïnstalleerd:

    npm start

Er is geen bouwstap: wat in de map staat, is wat er draait.

## Wegwijzer

| Bestand | Wat het doet |
| --- | --- |
| `index.html` | Titelscherm, knoppen en opmaak |
| `js/main.js` | Opbouw van de wereld, grond, besturing, kaartje, beeldkwaliteit |
| `js/huizen.js` | Zet huizen, tuinmuren en erven langs de straatranden en verzint gewone panden |
| `js/reeksen.js` | Huizenrijen die naar een tekening zijn gemaakt, zoals de oostkant van de markt in 1643 |
| `js/pand.js` | Bouwt één pand: gevel met ramen, deuren en nissen, top, dak en schoorstenen |
| `js/verf.js` | Schildert alle texturen: ramen, luiken, deuren, baksteen, daken, keien, zandsteen |
| `js/monumenten.js` | Martinitoren en -kerk, raadhuis, Goudkantoor, Hoofdwacht, Prinsenhof, Jacobijnerkerk, Poelepoort, A-kerk, Broerkerk |
| `js/leven.js` | Kramen, mensen, kinderen, dieren, wagens, bomen, rook, vogels, regen |
| `js/lucht.js` | Zon, wolken, mist, weer en kleurtoon |
| `js/geluid.js` | Geluid, live gemaakt |
| `js/kaart.js` | Straten en blokken in meters. Niet met de hand wijzigen |
| `js/stad.js` | Wallen, grachten, bruggen, poorten, molens en Tuighuis |
| `js/vesting.js` | Kanonnen, wachters, kruithuizen, bedekte weg, ophaalbruggen die bewegen |
| `js/schepen.js` | Schepen met lading en schippers, eb en vloed, de twee sluisjes |
| `js/oudestad.js` | Resten van de stadsmuur, Tibbetoren, wachthuizen, schandpaal, rijen kamers en het vuil in arme straten |
| `js/stadkaart.js` | De hele stad in meters. Niet met de hand wijzigen |
| `gereedschap/kaart.py` | Maakt `js/kaart.js`, het centrum; hier pas je blokken en straten aan |
| `gereedschap/stad.py` | Maakt `js/stadkaart.js` en `haubois.jpg`; draaien na `kaart.py` |
| `bron/` | De oude prent en de bouwblokken van nu |
| `bron/beeldbank/` | 155 prenten en kaarten uit de Beeldbank Groningen, met [bronvermelding](bron/beeldbank/README.md) |
| `bron/reconstructies/` | Moderne kleurbeelden, alleen voor sfeer |
| `gereedschap/controle.py` | Legt de app over de rechtgetrokken prent, voor verdwenen gebouwen |
| `gereedschap/kijk.mjs` | Maakt schermafbeeldingen om wijzigingen te beoordelen |

Waar we staan en wat er komt: [docs/ONTWIKKELPAD.md](docs/ONTWIKKELPAD.md). Per versie: [docs/LOGBOEK.md](docs/LOGBOEK.md). Gebruikte tekeningen: [docs/BRONNEN.md](docs/BRONNEN.md).

## Echt en verzonnen

Gevellijnen komen uit de BAG en straatassen uit het Nationaal Wegenbestand (open data via PDOK, opgehaald op 30 december 2026). Waar de oude prent afwijkt, volgt de app de prent, zoals bij de noordkant van de Grote Markt. Waar beide gelijk horen te zijn, ligt de helft van de gevellijnen binnen een meter van nu. De Grote Markt volgt een oude opmeting. De tien huizen aan de oostkant, het raadhuis, het Goudkantoor, de Hoofdwacht, de Martinikerk en -toren en het Prinsenhof zijn naar tekeningen gemaakt (zie `docs/BRONNEN.md`). De andere huizen, de kleuren, de kramen en de mensen zijn verzonnen in de stijl van de tijd.

3D-bibliotheek: [three.js](https://threejs.org) 0.180.0 (MIT, zie `js/three-LICENSE.txt`), meegeleverd in `js/`.

## Licentie

Alles wat Jeroen Hut samen met Claude voor dit project heeft gemaakt valt onder de [PolyForm Noncommercial License 1.0.0](LICENSE.md): de code, de 3D-stad, de teksten, de documentatie en `deel.jpg`. De broncode is voor iedereen open. Je mag alles gebruiken, aanpassen en delen voor niet-commerciële doelen, zoals hobby, studie, onderwijs, onderzoek en musea. Geef de licentie en de regel hieronder door. Voor commercieel gebruik is toestemming van Jeroen Hut nodig.

Required Notice: Copyright 2026 Jeroen Hut (https://github.com/jeroenhut/Groningenin1650)

Deze licentie geldt niet voor materiaal van anderen. Dat houdt zijn eigen voorwaarden:

| Materiaal | Waar | Voorwaarden |
| --- | --- | --- |
| Prenten, tekeningen en kaarten | `bron/beeldbank/` | Beeldbank Groningen, collectie Groninger Archieven; zie de [bronvermelding](bron/beeldbank/README.md) |
| Kaart van Haubois in de app | `haubois.jpg` | Bewerking van beeld 2376_064 uit de Beeldbank; dezelfde voorwaarden |
| Prent van Blaeu | `bron/groeninga-blaeu.jpg` | Afkomstig van Wikimedia Commons; voorwaarden van die pagina |
| Moderne kleurbeelden | `bron/reconstructies/` | Zie de [toelichting](bron/reconstructies/README.md) |
| Gevellijnen en straatassen | `bron/pdok-blokken.txt`, verwerkt in `js/kaart.js` en `js/stadkaart.js` | Open data van BAG en Nationaal Wegenbestand; voorwaarden van [PDOK](https://www.pdok.nl) en de bronhouders |
| three.js | `js/three.module.min.js`, `js/three.core.min.js` | MIT, eigen makers; zie `js/three-LICENSE.txt` |
