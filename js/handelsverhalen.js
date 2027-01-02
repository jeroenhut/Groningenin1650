import { pijpOpPrent } from './boterdiep.js';
// De wandelingen werken ook op de losse kaart, zonder WebGL of een 3D-scène.
const kaart=['Haubois · Groninger Archieven 2376_064','https://hdl.handle.net/21.12105/7adf95bb-7afb-2925-76cd-b9c2a943536d'];
const dam=['Gemeente Groningen · De Steenmarkt','https://gemeenteraad.groningen.nl/Documenten/bestplan-regiotram-printeditie-vaststelling-Regiotram-I-en-II-15-6-12-3.pdf#page=71'];
const klei=['Jan van den Broek · Kleisloot, Nye Graft en Boterdiep','https://www.vanlauwerstoteems.nl/uploads/1/1/7/1/117136146/gdw9.pdf#page=35'];
const huizen=['Gemeente Groningen · De oudste huizen','https://erfgoed.groningen.nl/sites/default/files/documents/10-Cultuurhistorische-Verkenning-Binnenstad.pdf#page=62'];
const wic=['De Verhalen van Groningen · Het slavernijverleden','https://www.deverhalenvangroningen.nl/alle-verhalen/het-slavernijverleden-van-groningen'];
const wijk=['Noorderbreedte · het Schuitenschuiverskwartier','https://noorderbreedte.nl/wp-content/uploads/2019/10/96503.pdf'];
const turf=['De Verhalen van Groningen · Vervening en turfwinning','https://www.deverhalenvangroningen.nl/alle-verhalen/groninger-ijkpunt-18-vervening-en-turfwinning'];
const markt=['De Verhalen van Groningen · 350 jaar Groninger markt','https://www.deverhalenvangroningen.nl/alle-verhalen/350-jaar-groninger-markt'];
const stapel=['De Verhalen van Groningen · Het stapelrecht','https://www.deverhalenvangroningen.nl/alle-verhalen/groninger-ijkpunt-10-het-stapelrecht'];
const gasthuis=['De Verhalen van Groningen · Opkomst Groninger gasthuizen','https://www.deverhalenvangroningen.nl/alle-verhalen/opkomst-groninger-gasthuizen'];
const kerk=['Nieuwe Kerk · Geschiedenis van het gebouw','https://nieuwekerkgroningen.nl/geschiedenis-van-het-gebouw/'];
const pest=['Kunstpunt Groningen · Nieuwe Kerkhof','https://www.kunstpuntgroningen.nl/stadsgroen/nieuwe-kerkhof/'];
const rug=['Universiteitsmuseum · De Academie vanaf 1614','https://www.rug.nl/museum/history/university-of-groningen/1614-1815'];
const water=['Gemeente Groningen · Binnenstad, het water','https://gemeenteraad.groningen.nl/Documenten/Bijlage/Bestemmingsplan-Binnenstad-bijlage-Cultuurhistorische-Verkenning-2.pdf#page=37'];
const trek=['Rijksdienst voor het Cultureel Erfgoed · Boterdiep en trekpad','https://monumentenregister.cultureelerfgoed.nl/monumenten/510674'];

function plek(n,sub,p,oog,lucht,t,let2,...bronnen){
  const k=-Math.atan2(lucht-2,Math.hypot(p[0]-oog[0],p[1]-oog[1]));
  return {n,sub,p,oog,lucht,k,t,let2,R:7,h:7,speld:p,bron:[kaart,...bronnen],
    prent:{beeld:'haubois.jpg',datum:'Omstreeks 1640',archief:kaart,
      beschrijving:n+' op de kaart van Egbert Haubois. '+let2}};
}

export const boterroute={id:'boterdiep',naam:'1650 · Volg het Boterdiep',haltes:[
  plek('De Kleisloot','Buiten de Ebbingepoort',[-433,-921],[-391,-862],34,
    'Kijk de stad uit. Een schipper op weg naar Noorderhoogebrug houdt hier de landweg naast zich. Op de kaart staat bij het water nog Klei Sloot. Volg het met je vinger terug, tot waar het de brede gracht raakt.',
    'Buiten de prent is de richting van het diep aangehouden. De precieze oevers en de rietkragen zijn geschat. Het traject naar Uithuizen kwam pas later in de eeuw gereed.',klei,trek),
  plek('Pijp van het Boterdiep','Onder de wal',[-357,-795],[-377,-830],14,
    'Waar gaat de schuit de stad in? Zoek naast de hoge poort voor het landverkeer het lage gewelf boven het water. Het heet een pijp. Wie vaart duikt onder de wal door. Boven het hoofd van de schipper kan de wacht gewoon doorlopen.',
    'De doorgang ligt op de plek van de kaart. Het profiel van de boog en de breedte van de vaargeul zijn gereconstrueerd.',klei),
  plek('Een schuit vol vaten','Langs de kade',[-211,-600],[-243,-637],14,
    'Aan beide kanten van het water loopt een straat. Een vat hoeft hier maar een paar meter van het boord naar de wal. Vergelijk dat met het werk dat nog wacht als de koper aan de andere kant van de stad woont. Daar komt een drager, slee of kar aan te pas.',
    'De schuit met tonnen verbeeldt een mogelijke vracht. We kennen de inhoud van de vaten op deze plek niet.',dam,water),
  plek('De Steenmarkt','Overslag tussen twee wateren',[-123,-487],[-171,-538],34,
    'Recht vooruit glinstert alweer water. Toch moet de schipper hier keren. Een dam hield het Boterdiep en het Schuitendiep gescheiden. De strook grond ertussen werd een plek om goederen over te laden. Haubois zet de naam Steen Marct midden op die open ruimte.',
    'De scheiding hing samen met de waterpeilen. De stapels baksteen en de houten stootpalen zijn een invulling. De twee peilen worden niet afzonderlijk berekend.',dam,klei)
]};

boterroute.haltes[1].speld=pijpOpPrent;

export const handelroute={id:'handel',naam:'1650 · Van schip naar markt',haltes:[
  plek('Op zee met de stad in de rug','Reitdiep bij de Kranepoort',[-766,-30],[-707,-66],23,
    'In 1650 kun je vanaf deze plek naar zee varen. Er heeft een gemetselde waterpoort in de weg gestaan. In 1633 liet de stad de Kranepijp slopen. De landpoort bleef staan. Zoek vanaf het water eens naar het verschil met de nauwe boog bij het Boterdiep.',
    'Het open water en de landpoort horen bij dezelfde toegang. De koers van elk zeilschip is nagebootst.',water),
  plek('Een haven die op en neer gaat','Noorderhaven',[-512,-173],[-569,-133],18,
    'Een schipper laat wat speling op zijn tros. De Noorderhaven staat via het Reitdiep in verbinding met zee. De hoogte van het dek ten opzichte van de kade verandert dus met het tij. Probeer je voor te stellen hoe je met zo’n hoogteverschil een zwaar vat op de wal krijgt.',
    'De haven ontstond op de plek van een oudere stadsgracht. De beweging van de schepen is een vereenvoudiging van eb en vloed.',water),
  plek('Hout aan de waterkant','Aanvoer bij de werf',[-639,-91],[-603,-103],19,
    'Een stapel lange stammen neemt op een kar een straat in beslag. Hier kun je het hout tot vlak bij de werf laten varen. Kijk van het laadruim naar het schip op de helling. Welke delen van een romp vragen om rechte balken en waar zou een krom stuk hout juist van pas komen?',
    'Haubois tekende een werf. De lading bij de helling en de bestemming van het hout zijn verondersteld.',water),
  plek('Een kelder onder je voeten','Hoge der A en Brugstraat',[-540,184],[-563,170],14,
    'Wie hier rond 1650 een huis koopt, kan al een paar eeuwen bouwgeschiedenis in handen krijgen. Langs de Hoge der A en in de Brugstraat stonden forse middeleeuwse steenhuizen. Onder de hoge begane grond zat een kelder. Zoek de opgetilde voordeur en de kleine vensters vlak boven de stoep.',
    'Oude muren konden achter een jongere gevel blijven staan. Kelderhoogten en de verdeling van de huistypen zijn geschat.',huizen),
  plek('De laatste meters uit Friesland','A-poort',[-665,264],[-596,239],28,
    'Het Hoendiep vormde de waterweg naar Friesland en verder naar Holland. Aan de westkant van Groningen eindigde die vaarweg vóór de vestinggracht. Voor een lading die de stad in moest, begon hier dus een nieuw stuk van de reis over land.',
    'De wagen op de weg is een voorbeeld van natransport. Het hele Hoendiep buiten de stad valt buiten deze reconstructie.',water),
  plek('Turf uit het zuidoosten','Van Winschoterdiep naar Schuitendiep',[492,246],[540,260],23,
    'Een turfschuit maakt de stad warm. De turf moest eerst in het veen gestoken en gedroogd worden. In 1628 stelde Groningen regels op voor de vervening rond Sappemeer. De stad had er belang bij dat de brandstof via haar eigen vaarwegen werd afgevoerd.',
    'De richting van de aanvoer is bekend. Het aantal schuiten, hun lading en het ritme van de lossers zijn voorbeelden.',turf,water),
  plek('Een brouwer met een goot','Het Schuitendiep',[388,102],[418,143],16,
    'Een brouwer heeft hier twee goede redenen om dicht bij het diep te zitten. Per schuit komt turf voor het vuur onder de ketels. Het water voor het bier kan via goten naar binnen. Een van de bieren waarmee Groningen naam maakte, heette Kuinbier.',
    'Brouwerijen zijn onder meer bij de Brouwersgang en de Vosgang beschreven. De blik gaat over de buurt. We wijzen geen afzonderlijk pand als brouwerij aan.',wijk),
  plek('Verlaat in het Damsterdiep','De weg naar Appingedam',[472.77,198.29],[513,170],21,
    'Een schuit uit het oosten is bijna bij het Schuitendiep. Nu moet de schipper wachten tot het water aan beide kanten van de deur even hoog staat. Hier maakte een verlaat de overgang tussen twee waterpeilen mogelijk. Vergelijk dat eens met de dam aan de Steenmarkt.',
    'De schepen op het Damsterdiep keren vóór het verlaat. Het schutten zelf wordt niet gesimuleerd.',wijk,water),
  plek('Een stad van schuitenschuivers','Gangen op het Eiland',[472,133],[530,143],37,
    'Een schuitenschuiver duwde zijn schuit met een lange stok voort. Kijk hier eens van bovenaf. Tussen de oevers van Schuitendiep en Damsterdiep liggen smalle gangen vol kleine huizen. In deze buurt woonden schippersfamilies vlak bij het water waar zij hun brood verdienden.',
    'Het huizenpatroon is naar de kaart gemodelleerd. De gezinnen achter de deuren zijn niet per adres bekend.',wijk,water),
  plek('Eerst naar Groningen','De Korenriepe aan de Brede Merckt',[57,-3],[17,0],14,
    'Een boer met graan uit de Ommelanden kon zijn koper niet altijd zelf uitzoeken. Door het stapelrecht moest hij het graan eerst in Groningen aanbieden. Daar hadden de kooplieden en brouwers plezier van. Aan de oostkant van de markt hoor je die handel nog in de naam Korenriepe. Een riepe is een stoep.',
    'De graanhandel is ouder dan de eerste officieel geregelde weekmarkt van 1666. De getoonde dag heeft geen vastgestelde weekdag.',markt,stapel)
]};

export const dagroute={id:'dag',naam:'1650 · Een dag in de stad',haltes:[
  plek('De kar blijft achter','Rademarkt',[279,338],[310,375],24,
    'Stel dat je met een wagen vol handelswaar aankomt. De paarden moeten ergens staan terwijl je zaken doet. Op de Rademarkt was plaats voor karren en wagens. Loop in gedachten verder met je spullen. Wie een zware last heeft, is nog een heel eind van de Brede Merckt.',
    'De functie van de markt is bekend. Waar elk span stond en welke route de koets naar binnen nam, is ingeschat.',markt),
  plek('Zoeken naar de slager','Tussen Oosterstraat en Gelkingestraat',[67,36],[26,18],13,
    'Vraag een Stadjer naar de Slagtersriepe en je wordt naar de zuidkant van de markt gestuurd. Kijk naar de twee straten die op het plein uitkomen. Daartussen hadden de slagers hun eigen deel. Eén plein kon zo verschillende markten en namen hebben.',
    'De historische plaatsnaam geeft een deel van het plein aan. De afzonderlijke kramen wisselden en hun plekken zijn geschat.',markt),
  plek('Boter op de stoep','De Botermarkt',[-10,52],[-5,15],12,
    'Schuif een stuk op langs de zuidkant, voorbij de Gelkingestraat. Tot aan de Herestraat heet het hier Botermarkt. Wie zuivel in de stad komt verkopen heeft met de marktregels te maken. Een koopman van buiten had vanouds op een jaarmarkt meer vrijheid dan op een gewone dag.',
    'De indeling in marktvakken is overgeleverd. Er is geen bewijs dat de vaten uit de schuit aan het Boterdiep bij deze kramen hoorden.',markt),
  plek('De klok gaat voor het eten','Pelstergasthuis',[-39.43,322.32],[-2,284],37,
    'De klok luidt. Iedere bewoner moet meteen op zijn eigen plaats aan tafel gaan zitten. Op het tafellinnen staan tinnen bekers. Van de kaas knabbelen mag niet, dronkaards mogen niet mee-eten en iedereen heeft wekelijks corvee. Dat schreef het stadsbestuur in 1627 aan de voogden van dit gasthuis.',
    'De instructie vertelt hoe de maaltijd hoorde te verlopen. Of alle bewoners zich daaraan hielden, blijft de vraag.',gasthuis),
  plek('Een bed in de Peperstraat','Pepergasthuis',[258.11,142.215],[214,185],37,
    'Een relikwie van Johannes de Doper trok in de middeleeuwen pelgrims naar de Martinikerk. Die reizigers hadden een bed nodig. Dit gasthuis uit 1405 ving ook arme Groningers op. In de zestiende eeuw gingen steeds meer mensen zich bij een gasthuis inkopen voor hun oude dag. Ze heetten proveniers.',
    'Een provenier kon zelfs land inbrengen. Aan de buitenkant is niet te zien wie een plaats kocht en wie afhankelijk was van liefdadigheid.',gasthuis),
  plek('Wie betaalde de schepen?','West-Indisch Huis',[-379.08,389.035],[-344,358],36,
    'In 1622 kreeg de West-Indische Compagnie een Groningse afdeling. Jonkers en kooplieden brachten samen ruim 800.000 gulden bijeen. De Kamer Stad en Lande had een sturende rol in de trans-Atlantische slavenhandel. De compagnie liet gevangengenomen Afrikanen onder dwang over de oceaan vervoeren en verkopen.',
    'De bron beschrijft de rol van de Groningse bestuurders en investeerders. De schepen in de Noorderhaven stellen geen geïdentificeerde WIC-schepen voor.',wic),
  plek('De naam van een schip','Van de Noorderhaven naar de Atlantische wereld',[-479,-218],[-528,-184],22,
    'Groeningen, Omlandia en Stad en Lande. Die namen droegen schepen die meevochten om de macht in Nederlands-Brazilië. Dichter bij huis kregen de Stad en de Ommelanden ruzie over de haven voor hun gezamenlijke WIC-kamer. De Stadjers wilden de handel niet aan Delfzijl afstaan.',
    'Dit is een uitzicht op de Groningse haven. De bron noemt de scheepsnamen, maar legt de drie schepen hier niet aan deze kade.',wic,water),
  plek('Een college in het Latijn','Academiegebouw',[-308.05,-48.315],[-278,-17],33,
    'Wat hoor je als je in de Broerstraat door een open raam een college opvangt? Latijn. Bij de start in 1614 telde de academie zes hoogleraren en in het eerste jaar 82 studenten. Dertig van hen kwamen uit het buitenland. Alleen mannen die de Latijnse school hadden doorlopen werden toegelaten.',
    'De aantallen slaan op het openingsjaar. Latijn bleef tot 1876 de officiële taal van het onderwijs aan de universiteit.',rug),
  plek('Waar laat je een os?','Ossenmarkt',[-362.74,-330.58],[-315,-300],21,
    'Op de Brede Merckt koop je graan, maar probeer daar eens een hele kudde te keren. In de nieuwe stadsuitleg lag dit ruime plein voor de handel in vee. Kijk naar de weg in de richting van de Boteringepoort. Langs die kant kon een boer uit het noorden de oude straten grotendeels vermijden.',
    'Het plein is op de kaart terug te vinden. De route van één boer en het gebruik op één specifieke dag zijn voorbeelden.',markt),
  plek('Een kerkhof zonder kerk','Nieuwe Kerkhof',[-372,-524.33],[-408,-479],45,
    'Wie hier nu een kerk verwacht, is tien jaar te vroeg voor de eerste bouwwerkzaamheden. In de tijd van de pest werden op deze hoge plek al mensen begraven. De stad groeide om het kerkhof heen. Pas tussen 1660 en 1664 verrees de Nieuwe Kerk, met een grondplan in de vorm van een Grieks kruis.',
    'Het open terrein hoort bij het gezicht van 1650. Kijk op de prent hoe dicht tuinen en erven nog bij de nieuwe straten liggen.',pest,kerk)
]};
