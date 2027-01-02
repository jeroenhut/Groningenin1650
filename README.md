# Groningen in 1650

Loop, rijd paard of vlieg door Groningen rond 1650, in de browser. De hele stad binnen de wallen is te bezoeken, opgebouwd uit de stadsplattegronden van Egbert Haubois (rond 1643) en Joan Blaeu (rond 1649) en het stratennet van nu.

**[Open de 3D-stad](https://jeroenhut.github.io/Groningenin1650/)** · [Volg het Boterdiep](https://jeroenhut.github.io/Groningenin1650/?boterdiep) · [Bekijk de historische kaart](https://jeroenhut.github.io/Groningenin1650/?kaart)

In [versie 0.14.1](docs/LOGBOEK.md) kun je de Kleisloot volgen tot aan de Steenmarkt. Kijk onderweg hoe werkplaatsen, pakhuizen en woonhuizen van elkaar verschillen. Op je telefoon vind je de FPS-teller onder **Tijd en weer**.

## Lokaal starten

De pagina moet via een webserver openen; dubbelklikken op `index.html` werkt niet. Met [Node.js](https://nodejs.org) geïnstalleerd:

    npm start

Er is geen bouwstap: wat in de map staat, is wat er draait.

Bij publicatie zet je voor gewijzigde scripts een nieuw versienummer achter `?v=` in de importmap onderaan `index.html`. Voeg ontbrekende scripts daar op dezelfde manier toe. De ingang `js/start.js` heeft een eigen scriptregel. Zo krijgen bezoekers met een oudere versie in hun browsercache de juiste combinatie van bestanden.

## Verken de stad op een werkdag in 1650

- [Volg het Boterdiep](https://jeroenhut.github.io/Groningenin1650/?boterdiep) vanaf de Kleisloot door de vestinggracht en de pijp bij de Ebbingepoort. Aan de Steenmarkt werd vracht overgeladen. [Op de oude kaart](https://jeroenhut.github.io/Groningenin1650/?kaart&boterdiep) zie je waarom de schuit daar keert.
- [Van schip naar markt](https://jeroenhut.github.io/Groningenin1650/?handel) voert van de getijdenhaven naar de stapelplaats voor graan. Kijk ook naar de werkplaatsen met hun brede deur, de laadluiken van de pakhuizen en de hoge stoepen bij de oudere huizen.
- [Een dag in de stad](https://jeroenhut.github.io/Groningenin1650/?dag) gaat onder meer over eten in het gasthuis, de Latijnse colleges en de Groningse betrokkenheid bij slavernij.

Kies onder **Tijd en weer** de ochtend om de lossers, de schuiten en de vaste ritten door zes landpoorten te zien. Verzet de tijd naar de nacht of schakel over naar het beleg om het verkeer te vergelijken. De aantallen, tijden en ritten zijn gereconstrueerd. De [historische toelichting](docs/BRONNEN.md) maakt onderscheid tussen de bronnen en de invulling van het model.

## De vesting in 1650 en tijdens het beleg van 1672

- [De zeventien dwingers](https://jeroenhut.github.io/Groningenin1650/?dwingers) opent boven de Boteringedwinger. Kies een naam voor het verhaal en een uitvergroting van de prent. Een bolwerk is ook rechtstreeks te openen, bijvoorbeeld [de Heredwinger](https://jeroenhut.github.io/Groningenin1650/?dwingers&halte=10).
- [Beren, geschut en de wacht](https://jeroenhut.github.io/Groningenin1650/?beren) begint bij de dammen voor de Marwixpijpen en gaat via het geschut en het tuighuis naar twee wachtgebouwen. In de vrije verkenning kun je op de dammen en op de monniken klikken.
- [Bommen Berend](https://jeroenhut.github.io/Groningenin1650/?1672) voegt het zuidelijke front toe aan de stad van 1650. Kies **Start beschieting** voor een demonstratie met kruitdamp en tegenvuur. De laatste halte toont de verlaten werken. Met **Terug naar 1650** verdwijnt het front. Op de [historische kaart](https://jeroenhut.github.io/Groningenin1650/?kaart&1672) zijn de loopgraven en batterijen in rood toegevoegd.

De aanleg van de vesting, het dagelijkse gebruik en de bezetting tijdens het beleg hebben elk een eigen [bronverantwoording](docs/BRONNEN.md). De opstelling is een interpretatie. De prent van Haubois is ouder dan het beleg.

## Zeven stadspoorten en de A

[Begin op de brug voor de Herepoort](https://jeroenhut.github.io/Groningenin1650/?poorten) of [ga meteen naar het Hoornsediep](https://jeroenhut.github.io/Groningenin1650/?aa). Via **Vrij lopen** kun je het gewelf in of langs de oever lopen. Met **Vliegen** volg je het water verder naar het zuiden. De knik staat op de prent van Haubois. Het landschap voorbij de kaartrand is een interpretatie.

## Wandelen en vergelijken

Kies **Stadswandelingen** op het beginscherm of onder **Tijd en weer**. Je springt per halte naar een plek op straat of een uitzicht vanuit de lucht. Kies **Bekijk de prent** om een archiefbeeld te vergelijken en **Hoe weten we dit?** voor de onderbouwing. Met **Vrij lopen** of **Vrij vliegen** verlaat je de gids. Kies onder **Tijd en weer** een rustige of drukke handelsdag. Dit herlaadt de stad.

- [De wandelingen op de kaart](https://jeroenhut.github.io/Groningenin1650/?kaart) werken zonder WebGL 2. De kaart opent ook automatisch als 3D niet kan starten.
- [Een rustige handelsdag in 3D](https://jeroenhut.github.io/Groningenin1650/?rustig) heeft minder kramen en minder marktgeluid.

## Controleren

Met Node.js 24 werkt `npm test` zonder extra pakketten. Dit controleert kaartprojectie, vaardoelen, hoogte bij het water, herstel van de automatische kwaliteit en de bronverwijzingen van de wandelingen. De proef gebruikt de meegeleverde Three.js. De 6.000 vaardoelen zijn verdeeld over drie binnenroutes en beide richtingen. De test omvat geen rompbreedte of doorvaarthoogte.

Voor de uitgebreidere proef met de echte gevelgeometrie is ook een canvas nodig.

    npm install --no-save --package-lock=false @napi-rs/canvas@0.1.100
    npm run meting
    npm run mobiel

De mobiele proef bouwt de echte scène met een gesimuleerd aanraakscherm van 390 × 844 CSS-pixels, een pixelverhouding van 3 en automatische kwaliteit. Hij telt zichtbare meshes en aangeboden driehoeken na 70 stappen van 22 ms per standpunt. Dit is een vergelijking zonder WebGL, pixels of schaduwpassages. De werkelijke beeldsnelheid staat op het apparaat onder **Tijd en weer**, naast de resolutieschaal en de afstand voor geveldetail.

| Aanzicht | Driehoeken 0.13.0 | Driehoeken 0.14.1 |
| --- | ---: | ---: |
| Brede Merckt | 1.917.903 | 647.153 |
| Scheepstimmerwerf | 1.888.068 | 546.474 |
| Boteringedwinger | 1.688.124 | 938.171 |
| Heredwinger | 1.678.863 | 931.910 |
| Aanval uit het zuiden | 1.382.473 | 434.445 |
| Bommen Berend | 1.450.634 | 701.221 |

| Volledig opgebouwde selectie in automatisch titelbeeld | Fijne groepen | Geometriebuffers |
| --- | ---: | ---: |
| 0.10.1 op desktop, effectief 485 m | 248 | 203,95 MiB |
| 0.11.0 op desktop, effectief 175 m | 45 | 45,87 MiB |

De berekening telt attributen en indices van de geselecteerde fijne huizen. Overig geheugen, videochip en beeldsnelheid vallen erbuiten. Tijdens het laden geldt ook een tijdslimiet. De resterende details verschijnen tijdens het kijken. In de browser geeft `GRO.meting()` de tijd vanaf navigatie tot het vrijgeven van de knoppen, het aantal geladen detailgroepen en het 95e percentiel van maximaal 180 recente beeldtijden in milliseconden. Metingen worden lokaal bijgehouden.

De volledige generator blijft `python gereedschap/stad.py` na `kaart.py`. Met `python gereedschap/stad.py --projectie` kun je uitsluitend de ijking en afgeleide lijnen verversen op een bestaande ondergrond met dezelfde wal. Bij een gewijzigde bronprent of waterloop moet de volledige generator draaien.

## Wegwijzer

| Bestand | Wat het doet |
| --- | --- |
| `index.html` | Titelscherm, knoppen en opmaak |
| `js/poortbouw.js`, `js/hoornsediep.js`, `js/boterdiep.js` | Landpoorten, tongewelven en buitenlopen van de A en het Boterdiep |
| `js/handelsverhalen.js`, `js/stadsverkeer.js` | Nieuwe wandelingen, vracht, ritten en stremmingen |
| `js/selectie.js` | Ruimtelijke selectie van stedelijke objecten en bewegende figuren |
| `js/start.js`, `js/gids.js`, `js/routes.js` | Opstarten, wandelingen, bronvergelijking en kaartmodus |
| `js/erven.js`, `js/gebouwen.js` | Bijzondere gebouwen, de school en de tuin van Munting |
| `js/handel.js`, `js/taferelen.js` | Handelsvakken en werk op de kade |
| `js/kaartprojectie.js`, `js/peil.js`, `js/kwaliteit.js` | Kaarttransformatie, proefprofiel en beeldkwaliteit |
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
| `js/noordkwartier.js` | Steenmarkt, tuinen, blekerijen en leerbereiderijen tussen Boterdiep en Turfsingel, met de hand van Haubois overgenomen |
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

Gevellijnen komen uit de BAG en straatassen uit het Nationaal Wegenbestand (open data via PDOK, opgehaald op 30 december 2026). Waar de oude prent afwijkt, volgt de app de prent, zoals bij de noordkant van de Grote Markt. Waar beide gelijk horen te zijn, ligt de helft van de gevellijnen binnen een meter van nu. De Grote Markt volgt een oude opmeting. De tien huizen aan de oostkant, het raadhuis, het Goudkantoor, de Hoofdwacht, de Martinikerk en -toren en het Prinsenhof zijn naar tekeningen gemaakt (zie `docs/BRONNEN.md`). Veel andere huizen, kleuren, kramen en mensen zijn verbeeld. Bij de nieuwe haltes staat welke delen de bronnen ondersteunen en welke zijn geschat.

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
