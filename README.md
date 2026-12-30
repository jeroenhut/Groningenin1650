# Groningen in 1650

Loop, rijd paard of vlieg door Groningen rond 1650, in de browser. De stad is opgebouwd uit de stadsplattegrond van Joan Blaeu (rond 1649). Versie 0.1 is een proefstuk van ongeveer 550 bij 550 meter rond de Grote Markt.

## Starten

De pagina moet via een webserver openen; dubbelklikken op `index.html` werkt niet. Met [Node.js](https://nodejs.org) geïnstalleerd:

    npm start

Er is geen bouwstap: wat in de map staat, is wat er draait.

## Wegwijzer

| Bestand | Wat het doet |
| --- | --- |
| `index.html` | Titelscherm, knoppen en opmaak |
| `js/main.js` | Opbouw van de wereld, grond, besturing, kaartje, beeldkwaliteit |
| `js/huizen.js` | Zet huizen, tuinmuren en erven langs de straatranden |
| `js/verf.js` | Schildert alle texturen: gevels, daken, keien, zandsteen |
| `js/monumenten.js` | Martinitoren en -kerk, raadhuis, Goudkantoor, Jacobijnerkerk, Poelepoort |
| `js/leven.js` | Kramen, mensen, paarden, bomen, rook, vogels, regen |
| `js/lucht.js` | Zon, wolken, mist, weer en kleurtoon |
| `js/geluid.js` | Geluid, live gemaakt |
| `js/kaart.js` | Straten en blokken in meters. Niet met de hand wijzigen |
| `gereedschap/kaart.py` | Maakt `js/kaart.js` en `prent.jpg` uit de oude kaart |
| `gereedschap/kijk.mjs` | Maakt schermafbeeldingen om wijzigingen te beoordelen |

Waar we staan en wat er komt: [docs/ONTWIKKELPAD.md](docs/ONTWIKKELPAD.md). Per versie: [docs/LOGBOEK.md](docs/LOGBOEK.md).

## Echt en verzonnen

De straten zijn van de kaart nagetrokken en geijkt op adressen van rijksmonumenten, gemiddeld op zo'n 15 meter nauwkeurig. Gevels, kramen en mensen zijn verzonnen in de stijl van de tijd. Het raadhuis is een vrije uitwerking van het tekeningetje op de kaart.

3D-bibliotheek: [three.js](https://threejs.org) 0.180.0 (MIT, zie `js/three-LICENSE.txt`), meegeleverd in `js/`.
