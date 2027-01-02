# Logboek

## 0.15.0 · Van de Steenmarkt tot de leerbereiders

- Het gebied tussen het Boterdiep en de Turfsingel volgt nu perceel voor perceel de prent van Haubois. Het staat in `js/noordkwartier.js`. Voorheen kwam het deels uit het huidige stratenplan.
- De Steenmarkt is een open plein tussen het Boterdiep en het Schuitendiep. De Taarmenners (Bloemstraat) komt erop uit. De Galgeweg ligt op zijn plek en de oostelijke Haverstraat is toegevoegd. De W.A. Scholtenstraat is weg: die is van later.
- Siertuinen, een boomgaard, bleekpercelen met heggen en bomen, en het terrein van de leerbereiders met ruim honderd looikuipen.
- Oude straatnamen ten westen van het Boterdiep waren één straat verschoven. Nu: Korenstraat, Haverstraat, Pijpstraat.
- Bij de Ebbingepoort liggen twee beren, aan elke kant van het Boterdiep één.

## 0.14.2 · Van straat door de poort

- Herestraat, Rademarkt en Nieuwe Boteringestraat bepalen nu de richting van hun poort, gewelf en brug. Voorheen stonden alle poorten haaks op de wal.
- Bij de A-poort en Ebbingepoort is het laatste straatpunt leidend. De Steentilpoort sluit met een bocht aan op het Damsterdiep. Bij de Kranepoort blijft de afslag langs de kade behouden. De hoeken zijn reconstructiekeuzes binnen het model.
- De bestrating, wagenroutes en haltes van de poortenwandeling volgen de nieuwe ligging. De tests vergelijken alle zeven doorgangen met onafhankelijke punten en controleren de aansluiting op het stratennet.

## 0.14.1 · De bocht bij de Ebbingepoort

- Het buitenwater en de landweg volgen samen de knikken op de prent. De eerste lijn door de tuinen bleek onjuist. De tekening van het opstaande gewelf en de onderdoorgang in 3D hebben elk een eigen referentiepunt.
- Extra toetsen op de waterlijn en de droge tuinen aan de hand van onafhankelijke punten op de prent. Ook de wagenroute en de wachtplek bij de brug volgen de verlegde weg.

## 0.14.0 · Van de Kleisloot naar de Steenmarkt

- Drie routes voor 1650 en een extra halte over de bevoorrading tijdens het beleg. Alle 74 haltes zijn beschikbaar in 3D en op de kaart. Bij de waterhaltes volgt een blauwe lijn het betreffende diep op de prent.
- Het Boterdiep loopt door de noordrand van het terrein. Een schuit vaart vanaf de veldzijde door de pijp tot bij de Steenmarkt. De loskade sluit het diep af aan de stadskant.
- Twaalf ritten over zes landpoorten en binnenwegen. Wagens wachten bij de ophaalbruggen. Graanwagens en sleden rijden na het lossen leeg terug. Schepen en dragers krijgen vracht per waterweg. Het beleg en het tijdstip werken door in het verkeer.
- Meer variatie in de gegenereerde panden. Voorgevels behouden op afstand hun eigen deuren, ramen, laadluiken en getrapte contouren. De lichte uitvoering gebruikt de bestaande gevelatlas.
- Mobiele resolutie en detailafstand reageren op langere beeldtijden. Vegetatie en verplaatsbare objecten worden in kleinere groepen getekend. De teller onder Tijd en weer toont beelden per seconde, resolutieschaal en detailafstand.
- Uitgebreide proeven voor de 10.000 vaarposities, twee buitenarmen, brugwacht, nacht, beleg, gevelontwerpen en de kaartweergave. Met `npm run mobiel` is de hoeveelheid tekenwerk in zes vaste aanzichten te vergelijken.

## 0.13.0 · De wacht op de wal

- Drie routes en dertig nieuwe haltes met eigen bronnen. De dwingers hebben één gedeeld register voor de kaart, het 3D-model en de klikteksten. De prent zoomt in op de gekozen dwinger.
- Negen beren bij vijf waterverbindingen zijn aanklikbaar over de hele rug. De koppen zijn gesloten met een rechthoek en een driehoek. De vijfhoek uit de oude versie leverde maar één driehoek op.
- Bermen, beschoeiing, doornstruiken en lokaal riet. De generator deelt de geometrie per soort en tekent alleen nabije pollen. Bij het Oude Rondeel vervallen één molen en de bijbehorende spullen.
- Gewijzigde patrouilles, wandelaars langs de oostwal en vijf onderhoudsplekken. Meer ruimte voor de vuurlijnen. De 28 kanonnen zijn modelkeuzes op basis van Haubois.
- Aparte belegeringslaag met opgetrokken bruggen, extra bemanning, twee batterijen, schanskorven, aarden naderingswerken en optionele beschieting. De aftocht verwijdert bemanning en materieel. Bij terugkeer herstellen de brugstanden van 1650.
- De testreeks controleert ook de verhalen, bezetting van de batterijen, het wisselen van periode, het stoppen van de beschieting en herstel van de brugstanden.

## 0.12.0 · De stad in door de poorten

- Route **Zeven stadspoorten en de A** met acht kijkplekken in de stad en op de kaart. Direct openen kan met `?poorten` of `?aa`.
- De doorgaande gewelven van de zeven landpoorten hebben zware houten deuren, beslag en een overgang naar het brugdek. Hieronder en boven op de wal kan afzonderlijk worden gelopen.
- De Herepoort volgt de maten van het bewaarde front. De Steentilpoort heeft een verwante natuurstenen gevel. De latere Oosterpoort en de twee hoge torens op de Boteringepoort zijn vervallen. Toelichting per poort in [BRONNEN.md](BRONNEN.md).
- De Drentsche Aa loopt via het Hoornsediep door de zuidelijke weiden. De oevers volgen de kaartknik, gaan verder door de achtergrond en hebben een natte rand en riet.
- Het botsingsraster gebruikt zwart voor beloopbare bruggen. De tests controleren de waterstrook, doorgangen, kijkpunten en de walgang.

## 0.11.0 (31 december 2026)

- Twee wandelingen met negen haltes. Volg Hendrik Munting van markt naar kruidentuin of ga via de Vismarkt naar de A en de scheepstimmerwerf. Beide routes werken ook op de kaart zonder WebGL 2. Iedere halte heeft een prent, bronnen en uitleg over de reconstructie.
- Oude schoolvleugel van de Statenzaal, kruidentuin aan de Rosen straet en tien modelpanden aan de Hoge der A. De buitenste A-poort heeft alleen een gewelf. De latere rechtbank is een woonhuis. De palenrij bij de markt is weg en particuliere lampen zijn schaars.
- Handelsvakken voor koren, vlees en boter. Via Tijd en weer wissel je tussen een rustige en een drukke handelsdag. De pagina herlaadt om kramen, mensen en botsingen samen te plaatsen. Langs de kade lossen dragers de vracht van hun schip. Overdag hoor je de werf.
- De vaarroutes, verlaten, wijken en minikaart gebruiken de vaste ijking met 47 punten. De A is bij de Marwixpijpen weer aangesloten op de vaarlijn. Een proefprofiel laat het straatpeil van de binnenstad naar de kades aflopen.
- De automatische stand begint met 140 m geveldetail. De kaart laadt parallel. Detail en resolutie kunnen herstellen na een trage periode. De zichtafstand van bomen en personen wisselt mee met de gekozen stand.
- Nieuwe controles met Node 24 via `npm test` en een afzonderlijke geometrieproef via `npm run meting`. Uitleg staat in de [README](../README.md).

## 0.10.1 (30 december 2026)
- Het versienummer staat ook op de startpagina en onder Tijd en weer, zodat je het op de telefoon ziet.

## 0.10 (30 december 2026)
Arm en rijk:
- Lange rijen eenkamerwoningen ("kamers") waar Haubois ze tekent: Ooster Opslach, Nieuwe Opslach, Muurstraat en Nieuwe Vismarkt. Ook in andere arme straten staan nu rijtjes kamers.
- Arme huizen zijn smaller, lager en ongeverfd. Huizen in de rijke straten zijn juist breder en hoger.
- Arme straten zijn modderig, met een open goot, mesthopen, varkenskotten, privaten, was en puin.
- Drie nieuwe groepen mensen in vale kleren, vaak op blote voeten. Meer bedelaars en soldaten. Wie je tegenkomt past beter bij de buurt.
- Grauwer weer en minder felle herfstkleuren.

Middeleeuwse resten en militaire gebouwen:
- Stadsmuur bij Achter de Muur, het deel dat de muur van het Pepergasthuis werd, en de Tibbetoren.
- Corps de Garde uit 1634, kleine wachthuizen bij de poorten, kaak en houten paard bij de Hoofdwacht, een hoefstal bij de Piqueurplaats.

Herstel:
- Witte naad in het water van het Schuitendiep (fout uit 0.9).
- Een kanon kon achter een boom staan; huizen staan niet meer over een straat heen.

## 0.9 (30 december 2026)
Vesting:
- Wal opnieuw gebouwd naar de doorsnede op de kaart van Haubois (2376_064): hoofdwal met borstwering, lage voorwal, gemetselde voet, gracht en bedekte weg met een flauw aflopende buitenkant.
- 28 kanonnen op de hoeken waar Haubois ze tekent, met houten bedding, kruitvat en kogels. Klikken laat ze afgaan, met rook, terugslag en geluid. Er is ook een saluut rondom de stad. Het zijn losse schoten: sinds 1648 was het vrede.
- Ophaalbruggen gaan met een klik omhoog en omlaag. Mensen en wagens wachten.
- Schildwachten, patrouilles, busschieters, twee kruithuizen, een uitvalspoort.

Water:
- Eb en vloed in de Haven, het Loopende Diep en het Schuitendiep. Een getij duurt tien minuten. De Grote Spilsluizen staan er niet: die zijn van 1673.
- Sluisjes in de A (1636) en in het Damsterdiep (1574).
- Nieuwe schepen in tien soorten, aangemeerd tegen de kade, met lading, schipper, touwen en loopplank. Een deel vaart rond.

Herstel:
- Dak van het koor van de Martinikerk: twee hoekpunten waren verwisseld.
- Huizen aan het water staan met de voorgevel naar de kade.

## 0.8.3 (30 december 2026)
- Blekerijen: het linnen ligt nu in bundels van vijf lange lappen naast elkaar, zoals Haubois het tekent (2376_064). Eerst lagen er losse witte stroken, ook dwars over moestuinen.
- Het doodlopende water in het noordoosten heeft grasoevers in plaats van een stenen kade. In de code heet het nog "Oude stadsgracht"; die naam staat niet op de kaart.
- Uitleg bij de Blekerijen en bij het doodlopende water.

## 0.8.2 (30 december 2026)
- Telefoon: beeld veel scherper. Eerst zakte de scherpte bij minder dan 60 beelden per seconde tot onder een beeldpunt; nu blijft die minstens anderhalf en gaat eerst het verre detail omlaag. Er wordt ook minder getekend.
- Telefoon: bediening met een en twee vingers in plaats van knoppen. Vliegend schuiven, knijpen, draaien en kantelen; te voet en te paard rondkijken, met twee vingers lopen, of op de straat tikken. Uitleg op de startpagina en onder Tijd en weer.
- A-poort met poortgebouw, zoals Haubois het tekent.

## 0.8.1 (30 december 2026)
- Waterpoorten opnieuw gebouwd als één geheel: doorgang, bogen met valhek, kademuren en dammen sluiten nu op elkaar aan. De Marwixpijpen liggen in de lijn van het diep. Het gebouw is een eigen ontwerp.
- Mensen: 46 uitvoeringen, en per persoon eigen kleuren, haar, lengte en bouw. Veel minder sjouwers, en minder gedrang op bruggen.

## 0.8 (30 december 2026)
- Zeven stadspoorten met elk een eigen vorm. De Kranepoort is rood met een puntgevel, naast het open Reitdiep.
- Waterpoorten: Marwixpijpen en Visserspijpen dubbel, Steentilpijp en Boterdiep enkel, met dammen en torentjes door de gracht. De Kranepijp was in 1633 gesloopt en staat er dus niet.
- Academiegebouw, drie gasthuizen, West-Indisch Huis en Hof van Justitie.
- Buurten verschillen: rijke gevels, pakhuizen langs het water, werkplaatsen, eenvoudige huisjes. Achter het voorhuis een binnenplaats en een los achterhuis, werkplaats, tuin of gang.
- Negentien soorten mensen, wagens, sleden, koetsen en ruiters, laden en lossen aan de kade, graan bij de molens, vee op de Ossenmarkt.
- Buiten de wallen weiden met vee, akkers, moestuinen, sloten, boerderijen en een tichelwerk.
- Klik of tik op een markante plek voor uitleg met bronnen (54 plekken, waarvan 18 molens).
- Bediening op de telefoon: stuurknop, rondkijken, knijpen, knoppen voor hoogte en snelheid, en een lichtere weergave.
- Voorbeeldkaart voor sociale media, uitleg over het project en een deelknop.

## 0.7 (30 december 2026)
Binnenterreinen gevuld naar de kaart van Haubois. In 0.6 stonden er alleen huizen langs de straat.
- De kaart is rechtgetrokken over de huizenblokken. Daarvan zijn 83 tuinen, boomgaarden en hoven (samen 7,3 hectare) binnen de oude stad met het oog afgelezen; de lijst staat in `gereedschap/stad.py`.
- De rest van de blokken in de oude stad staat nu vol: diepere voorhuizen, daarachter rijen achterhuizen, en kavelmuren. Van ongeveer 4.900 naar 8.100 panden.
- In de stadsuitleg en langs de wal bepaalt de dichtheid van de arcering op de kaart waar huizen staan en waar tuin of boomgaard ligt.

## 0.6.2 (30 december 2026)
- Scrollen zoomt in en uit: vliegend naar de aangewezen plek toe, te voet en te paard met de camera achter je. Tempo gaat nu met + en -.
- Het indrukken van het muiswiel verandert de snelheid niet meer, en rondkijken gaat ook zonder die knop sneller.

## 0.6.1 (30 december 2026)
- Lopen, paardrijden en vliegen ruim twee keer zo snel; muiswiel regelt het tempo. Hoger in de lucht vlieg je vanzelf harder.
- Volledige gevels tot 450 meter in plaats van 100. Op een vlotte computer groeit dat door tot de hele stad, op een trage krimpt het. Bomen en mensen zijn ook verder te zien, en de lucht is helderder.
- Middelste muisknop vasthouden en slepen: vliegend draai je om de plek waar je naar wijst, te voet en te paard kijk je sneller rond.
- Bordjes staan niet meer over elkaar heen.

## 0.6 (30 december 2026)
De hele stad binnen de wallen, naar de kaart van Egbert Haubois (rond 1643).
- Nieuw: `gereedschap/stad.py` ijkt de kaart op ruim 40 kruispunten van nu (helft binnen 14 meter, 90% binnen 31 meter) en maakt `js/stadkaart.js`.
- Wallen van 7,2 kilometer met dwingers en bomen, stadsgracht, grachten met kades en bruggen, zeven poorten met een lange houten brug, 18 standerdmolens en ruim 80 schepen en bootjes.
- A-kerk met de torenspits van vóór 1671, Broerkerk, binnen A-poort en het Tuighuis van 1644, naar tekeningen uit de Beeldbank.
- Ruim 4.800 huizen. Dichtbij hebben ze volledige gevels, ver weg een eenvoudige vorm; dat wisselt tijdens het lopen.
- Je kunt over de wal lopen en door de poorten naar buiten. De kaart in beeld is nu die van Haubois.
- De platte prent van Blaeu rond het proefstuk is weg; daar ligt nu stad en weiland.

## 0.5 (30 december 2026)
- Raadhuis en Wijnhuis herbouwd naar de opstanden die T. Beckeringh in 1774-1775 van alle vier de zijden tekende. Hoogtes, vensters, toppen, bordes, zuilengang en binnenplaats zijn van die tekeningen afgelezen.
- Namen rechtgezet: het hoge oostelijke deel is het Wijnhuis, het westelijke deel met het bordes het Raadhuis. In 0.4 stonden ze omgewisseld.
- Drie huizen aan de zuidkant toegevoegd, en de dakruiter van de kaart van Haubois.
- 155 beelden uit de Beeldbank Groningen opgeslagen in `bron/beeldbank/`, met bronvermelding.

## 0.4 (30 december 2026)
Gebouwen en markt verrijkt met dertien tekeningen uit de Beeldbank Groningen (zie `BRONNEN.md`).
- Elk huis heeft nu een eigen gevel met echte diepte: kruisramen, luiken, boogdeuren met stoep, nissen, banden, ankers en negen soorten geveltoppen. De vijftien vaste gevelplaten zijn weg.
- De tien huizen aan de oostkant van de Grote Markt zijn nagebouwd naar de gravure van 1643.
- Raadhuis en Wijnhuis opnieuw: twee vleugels met de nok van noord naar zuid. In 0.3 stond het dak een kwartslag verkeerd.
- Martinitoren, Martinikerk, Goudkantoor en Poelepoort opnieuw; Hoofdwacht en Prinsenhof toegevoegd.
- De markt ligt op de opmeting van Verburgh: gemiddeld 1 meter afwijking, hoogstens 3.
- Leven: kinderen, honden, varkens, kippen, kruiwagens, een rijdende wagen, paardenhandel, wasgoed, stoeppalen, uitgestalde waar en een grafdelver.

## 0.3 (30 december 2026)
Verdwenen gebouwen nagelopen op de rechtgetrokken prent (`gereedschap/controle.py`).
- Raadhuis: voorgevel evenwijdig aan de Gelkingestraat, 22 bij 35 meter, dwars voorhuis met poort, hoge zaal en lagere zuidvleugel. 't Plein ligt er ommuurd naast.
- Collecthuis op de plek van het huidige Goudkantoor, met de verdwenen aanbouw en het losse blokje aan het Koude Gat.
- Jacobijnerkerk op de juiste plek, met ommuurd hof aan de Jacobijnerstraat en kloostergang.
- Poelepoort: één slanke poorttoren met blauw dak in plaats van twee ronde torens; muurstraat naar het zuiden toegevoegd.
- Verdwenen steeg achter de Boteringestraat teruggebracht.

## 0.2 (30 december 2026)
- Plattegrond opnieuw opgezet op de huidige gevellijnen (BAG) en straatassen (Nationaal Wegenbestand), via PDOK.
- De prent van 1650 ligt nu met 37 ijkpunten op het huidige stratennet; straatnamen zijn daardoor ook gecorrigeerd.
- De noordkant van de Grote Markt volgt de prent, omdat de markt toen smaller was.
- Buiten de uitgewerkte blokken blijft de oude kaart zichtbaar.

## 0.1 (30 december 2026)
- Eerste proefstuk rond de Grote Markt: te voet, te paard en vliegend.
- Tijd van de dag, vier soorten weer, geluid, oude kaart als minikaart met snelreizen.
- Straten geijkt op monumentadressen; OpenStreetMap was niet bereikbaar.
- Oordeel van Jeroen: goede eerste stap, maar de sfeer is er nog niet, de stad leeft nog niet en de gebouwen zijn te eentonig.
