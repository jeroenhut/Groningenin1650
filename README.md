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
| `js/stad.js` | Wallen, grachten, bruggen, poorten, molens, schepen en Tuighuis |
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
