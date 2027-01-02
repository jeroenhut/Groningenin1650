// Eén register voor de kaart, de klikplekken en de opbouw van de 3D-wal.
// De getallen zijn hoekpunten in STAD.wal, geen historische nummers.
import { STAD } from './stadkaart.js';

const prent = ['Egbert Haubois · Groninger Archieven 2376_064','https://hdl.handle.net/21.12105/7adf95bb-7afb-2925-76cd-b9c2a943536d'];
const hout = ['Edward Houting · Van dwinger tot singel','https://www.noorderbreedte.nl/wp-content/uploads/2019/10/93501.pdf'];
const molen = ['B.D. Poppen · Groninger standerdmolens, tabel op p. 6','https://www.bdpoppen.nl/pdf/Het_verloop_van_de_Groninger_standerdmolens.pdf#page=6'];
const blik = ['Groninganus · Haubois per dwinger bekeken','https://groninganus.wordpress.com/2019/04/11/de-stad-haar-wallen-de-molens-en-de-wind/'];
const peil = ['Gemeente Groningen · Binnenstad, Water rond en in de stad','https://gemeenteraad.groningen.nl/Documenten/Bijlage/Bestemmingsplan-Binnenstad-bijlage-Cultuurhistorische-Verkenning-2.pdf#page=37'];
const beer = ['De beer en monnik als hindernis · vergelijkingsvoorbeeld Willemstad','https://api1.ibabs.eu/publicdownload.aspx?id=136b1fdb-2799-4300-b695-5809e81c3673&site=Moerdijk#page=9'];
const ontzet = ['Canon van Nederland · Bommen Berend','https://www.canonvannederland.nl/nl/groningen/groningen/bommen-berend'];
const rug = ['Universiteitsbibliotheek Groningen · De Academie en het Ontzet','https://www.rug.nl/library/heritage/exhibitions/virtual-exhibitions/go350'];
const leger = ['Universiteitsbibliotheek Utrecht · Kaart van het beleg, blad 2','https://objects.library.uu.nl/download/1874-290939/pdf#page=2'];
const plaat = ['Rijksmuseum · Belegering van Groningen, 1672','https://www.rijksmuseum.nl/nl/collectie/object/Belegering-van-Groningen-1672--bd7f7c29844c7e9b9083a7be354093ea'];
const beeld = beschrijving => ({ beeld:'haubois.jpg', datum:'Omstreeks 1640 · vóór het beleg', archief:prent, beschrijving });

export const HOEKEN = [3,8,13,18,23,24,29,33,34,38,39,43,44,45,49,54,59,64,65,69,70,71,75,76,77,81,82,85];
const verhalen = [
  [3,'Boteringedwinger','Kruit en koren',
    'Het grote dak hoort bij het kruithuis van 1641. Even verderop maalde een windmolen graan. Deze standerdmolen hield het hier tot 1784 vol, langer dan alle andere van dit type op de stadswal.',
    'Zoek het losse gebouw achter de punt, tussen de Boteringe- en Ebbingepoort.',hout,molen,blik],
  [8,'Ebbingedwinger','Een molen boven de noordelijke vaarweg',
    'Wie met een schuit over het Boterdiep kwam, zag hier hoog boven de ingang een molen draaien. Haubois tekende onder aan de molenberg ook een klein huis. De standerdmolen verdween in 1703.',
    'Volg het Boterdiep tot aan de wal. De molen staat op een heuveltje aan de stadskant.',molen,blik],
  [13,'Jacobijnerdwinger','Rechtspraak binnen de palen',
    'Op deze dwinger voerde het leger doodvonnissen uit. De prent geeft een zeldzaam kijkje op de plek. Achter een omheining staat een houten stellage. Wie vanuit de stad kwam, moest eerst langs de tuinen van de nieuwe uitleg.',
    'Kijk binnen de omheining. De precieze constructie van het houtwerk is onbekend.',blik],
  [18,'Sint-Walburgsdwinger','Een omweg naar de voorwal',
    'Op dit noordoostelijke bolwerk ontbreekt de gebruikelijke windmolen. Volg de wal naar de Sint-Jansdwinger. Halverwege staat op de kaart een minuscuul woord, ‘Sortie’. Via zo’n uitvalspoort kon de wacht de lagere wal bereiken terwijl de grote poorten dicht bleven.',
    'Zoek de sortie boven de blekerijen. Alleen de twee uiteinden zijn in 3D uitgewerkt.',blik],
  [23,'Sint-Jansdwinger','Een vierkant achter het geschut',
    'Kijk vanaf de punt terug naar het Schuitendiep. Daar tekende Haubois een bijna vierkant complex rond een binnenplaats, het nieuwe artilleriehuis. Zo lagen de voorraden dicht bij de oostelijke wal. Tussen het geschut en het gebouw liep een lijnbaan waar touw werd geslagen.',
    'Zoek de woorden ‘Nieuwe Artillery Huijs’ en de lange smalle lijnbaan op de prent.',hout],
  [28,'Poeldwinger','De wind keert terug',
    'Na drie bolwerken zonder molen verschijnt hier weer een stel wieken. De standerdmolen van de Poeledwinger was al vóór 1733 verdwenen. Op de korte flank aan de kant van de Steentilpoort zie je hoe het geschut de toegang tot de stad kon bestrijken.',
    'De spelling Poeledwinger komt ook voor. Vergelijk de binnenkant van de punt met de drie bolwerken ervoor.',molen,blik],
  [33,'Steentildwinger','Wandelen tussen de kanonnen',
    'Aan deze kant van de stad kwamen vracht en wandelaars elkaar tegen. Naast de poort liep het Damsterdiep tussen gemetselde dammen door. Het stuk wal van de Steentilpoort naar de Ebbingepoort was een geliefde wandeling.',
    'Zoek de smalle vaarstrook naast de brug. Het driehoekige terrein van de dwinger zelf bleef vrij van molens.',hout,peil,blik],
  [39,'Drenckelaarsdwinger','Twee bogen en een molenberg',
    'Kijk langs de flank naar de dubbele waterpoort. Haubois noemt de bogen naar de Drenckelaar. Turf kwam langs deze kant de stad binnen. Op de molenberg aan de stadskant stond een standerdmolen die al vóór 1694 verdween.',
    'De Drenckelaarspijpen heten ook Visserspijpen. Zoek het huisje aan de voet van de molen.',molen,blik,peil],
  [44,'Oosterdwinger','Tussen twee toegangspoorten',
    'Aan de ene kant ligt de Oosterpoort, aan de andere de Herepoort. Juist het droge land voor deze punt werd in de zomer van 1672 een front. Op de belegeringskaart lopen de werken van Keulen en Münster aan weerszijden van de Oosterweg naar de stad.',
    'Haubois toont de dwinger vóór de aanval. Vergelijk hem met het blad uit Utrecht, met de stad links.',leger,rug],
  [49,'Heredwinger','Wasgoed in het schootsveld',
    'Op de prent delen een bleker en een molenaar dit bolwerk met de wacht. Bij een poeltje hangen lange rijen wasgoed. Wat er met de molen gebeurde, is minder duidelijk. In het molenonderzoek staat bij 1672 een vraagteken.',
    'Zoek de waslijnen achter de wal. Een verband tussen het verdwijnen van de molen en het beleg is mogelijk.',blik,molen],
  [54,'Oude Rondeelsdwinger','Twee molens in de zuidwestenwind',
    'Op een vroege kaart van Haubois staan hier twee molens. Eén staat ongewoon ver naar voren, midden op het bolwerk. Beide tegelijk in 1650? Waarschijnlijk was er toen nog maar één. Poppen dateert het verdwijnen van een van de twee al vóór 1643 en dat van de andere in 1759.',
    'Het model laat één standerdmolen zien. Welke van de twee als eerste verdween is hier een aanname.',molen,blik],
  [59,'Marwixdwinger','Waar de A de stad binnenkomt',
    'Ten westen van dit bolwerk snijden de Marwixpijpen door de wal. De twee lange muren buiten de bogen houden het water van de A apart van de vestinggracht. De molen bij deze dwinger bleef tot 1731 staan.',
    'Volg de A vanuit het weiland tot aan de twee beren. In de wandeling over de wacht kun je ze van dichtbij bekijken.',peil,molen],
  [64,'A-dwinger','Tussen rivier en landweg',
    'Aan de ene kant zie je de A, aan de andere kant de uitvalsweg door de A-poort. Achter de borstwering is op de prent opvallend veel ruimte. De molen staat in de keel, de open verbinding met de stad. Hij verdween vóór 1771.',
    'Let op het verschil met de veel drukkere Kranendwinger verder langs de westwal.',blik,molen],
  [70,'Kranendwinger','De belastingman tussen de wieken',
    'Twee molens en daartussen een klein huis. Daar woonde de chercher, in Groningen de sarries genoemd. Deze provinciale ambtenaar controleerde de belasting op het malen van graan. Zelfs boven op de wal was de fiscus dichtbij.',
    'De prent in het artikel van Poppen laat de sarrieshut tussen de molens van de Cranedwinger goed zien.',molen,blik],
  [76,'Reitdiepsdwinger','Schepen onder de wal',
    'Vlak achter de dwinger werkten scheepstimmerlieden aan de werf. Hier werden ook schepen voor de West-Indische Compagnie gebouwd. Aan de andere kant lag een van de breedste stukken vestinggracht, plaatselijk zo’n 75 meter volgens Houting.',
    'Volg de werf naar het havenwater. Later werd een deel van dit water gedempt voor de weg naar de brug.',hout,blik],
  [81,'Kruitdwinger','Een molen zonder wieken',
    'De oude naam Cruud dwinger is een aanwijzing. In de nabije Cruudstraat, tegenwoordig de Grote Kruisstraat, draaide een kruitmolen op paardenkracht. Opslag en productie lagen apart. De kruithuizen stonden verderop in de Jats- en Boteringedwinger.',
    'Zoek de polvermeulen op het kaartfragment in Van dwinger tot singel. Het werktuig zelf is niet gereconstrueerd.',hout],
  [86,'Jatsdwinger','Hier mocht je niet roken',
    'Achter de houten schutting lag vanaf 1637 buskruit. De wacht moest erop letten dat niemand in de buurt rookte. Ook zomaar een ommetje bij het kruithuis was verboden. De bochten van de wal herken je nu nog in het Noorderplantsoen.',
    'Vergelijk de omheining met het open terrein bij de Boteringedwinger. De plaats van de wachters is geschat.',hout]
];
export const DWINGER = verhalen.map(([i,n])=>[i,n]);
export const naamVan = i => DWINGER.reduce((a,b) => {
  const d = j => Math.min(Math.abs(i-j),STAD.wal[0].length-Math.abs(i-j));
  return d(a[0]) <= d(b[0]) ? a : b;
})[1];

export const walroute = { id:'dwingers', naam:'De zeventien dwingers', haltes:verhalen.map(([i,n,sub,t,zoek,...bronnen])=>{
  const a=STAD.wal[0][i], p=STAD.wal[6][i], aantal=HOEKEN.filter(j=>naamVan(j)===n).length;
  // Kijk vanaf de gracht schuin over de punt naar het binnenplein.
  const oog=a.map((v,j)=>v+.66*(v-p[j]));
  return {i,n,sub,t,p,oog,speld:p,lucht:52,k:-.49,R:14,h:9,
    let2:zoek+' In dit model '+(aantal===1?'staat één kanon':'staan '+aantal+' kanonnen')+' bij deze dwinger. De kaart geeft een aanwijzing voor de plek. Het aantal stukken en de bezetting in 1650 kennen we hier niet precies.',
    bron:[prent,...bronnen],prent:beeld(zoek)};
})};

export const BEREN = {
  A:['Marwixpijpen','De Drentsche Aa stroomde via het Hoornsediep de stad in. Tussen de twee beren kon het rivierwater verder zonder vrij uit te wisselen met de vestinggracht. Zo konden de verdedigers water in de gracht houden als het peil in de vaarweg zakte.',[-621,484],[-602,454]],
  Haven:['Reitdiep','De haven stond via het Reitdiep in verbinding met zee. Eb en vloed bewogen het havenwater. De beren aan de monding hielden dat getij gescheiden van de gracht. Tussen de dammen bleef de weg voor de schepen open.',[-840,-34],[-805,-10]],
  Boterdiep:['Boterdiep','Vanaf de Ebbingepoort zie je hoe dicht de landweg en het vaarwater bij elkaar lagen. Volg de rug van de dam tot de monding van het Boterdiep. Aan de kant van de brug ligt een tweede beer. Haubois tekent op allebei een torentje. Een foto uit de negentiende eeuw laat ze nog zien.',[-412,-883],[-370,-831]],
  Damsterdiep:['Damsterdiep','De Steentilbrug voerde mensen over de gracht. De gemetselde dammen ernaast hielden het vaarwater apart. Schepen voeren ertussen, terwijl de wacht moest voorkomen dat een aanvaller over de dam liep.',[752,78],[736,57]],
  Schuitendiep:['Visserspijpen','Bij de dubbele doorgang van het Schuitendiep waaieren twee beren uit naar het Winschoterdiep. De schuit kon de wal door terwijl de gracht aan weerszijden een hindernis bleef.',[609,331],[576,297]]
};
export function bijBeer(sleutel) {
  const [naam,t,oog,p]=BEREN[sleutel];
  return {n:'Beer bij '+(/pijpen/.test(naam)?'de ':'het ')+naam,sub:'Een dam met een scherpe rug',oog,p,lucht:19,k:-.47,
    t:t+' De spitse bovenkant heet een ezelsrug. De opstaande hindernis erop heet een monnik. Beide maken oversteken lastig.',
    let2:'De waterkering is historisch onderbouwd. De vorm, bekleding en hoogte van de monnik zijn geschat.'+(sleutel==='Boterdiep'?' Een latere plattegrond noemt beide dammen "steenen beer".':''),
    bron:[prent,peil,beer],prent:beeld('Volg bij '+naam+' de smalle dam langs het vaarwater tot de buitenrand van de gracht.')};
}

const halte = (n,sub,oog,p,lucht,k,t,let2,...bronnen) =>
  ({n,sub,oog,p,lucht,k,t,let2,bron:[prent,...bronnen],prent:beeld(let2)});
export const wachtroute={id:'beren',naam:'Beren, geschut en de wacht',haltes:[
  bijBeer('A'),bijBeer('Haven'),bijBeer('Boterdiep'),bijBeer('Damsterdiep'),bijBeer('Schuitendiep'),
  halte('Op de Oosterdwinger','Het geschut van de vesting',[276,563],[286,573],11,-.36,
    'Kijk naar de houten wagen onder de loop. Zo’n affuit kon bij het schot achteruitrollen. Op de flanken stond geschut dat ook langs de aangrenzende wal kon vuren. De lage wal aan de waterkant gaf de verdedigers een tweede positie.',
    'Haubois tekende kanonnen op de hoeken. De houten beddingen, de affuiten en de onderhoudsploeg zijn een reconstructie. Een klik op een kanon geeft een demonstratie.',hout),
  halte('Van voorwal tot veld','Dwars door de verdediging',[688,-273],[577,-244],52,-.43,
    'Volg de hellingen van binnen naar buiten. Achter de hoge borstwering loopt de wacht. Lager ligt de voorwal, ook wel fausse-braye genoemd. Aan de overkant van de gracht ligt de bedekte weg. Een lage aardwal onttrekt de soldaten daar aan het zicht. Het laatste flauwe talud naar het veld heet het glacis.',
    'Boven aan de prent staat de doorsnede. De hoogten en breedten in het model zijn benaderingen.',hout),
  halte('Voorraad voor de wal','Het artilleriehuis',[262,-206],STAD.artil,36,-.46,
    'Stukken op de wal waren maar een deel van de verdediging. In het tuighuis kon de stad wapens en munitie bewaren. Het kruit kreeg in de jaren dertig en veertig afzonderlijke gebouwen aan de noordzijde, ver van het verwachte aanvalsfront.',
    'Zoek de vierkante binnenplaats van het artilleriehuis. De inhoud van de magazijnen is niet geïnventariseerd voor 1650.',hout),
  halte('Corps de Garde','De wacht in de Oude Boteringestraat',[-296,-261],[-323.26,-256.7],16,-.35,
    'Ook midden in de stad had de wacht een eigen plek. In 1634 verrees hier een wachthuis met een open galerij. Let op de natuurstenen zuilen onder de bakstenen verdieping. Aan de Oude Boteringestraat 72 staat het gebouw nog steeds, maar de bogen zijn later dichtgezet.',
    'Het monumentenregister beschrijft de galerij en de verdieping. De wachtposten en hun uitrusting zijn ingevuld.',
    ['Rijksdienst voor het Cultureel Erfgoed · Corps de Garde','https://monumentenregister.cultureelerfgoed.nl/monumenten/18640']),
  halte('De Hoofdwacht','Onder de Martinitoren',[8,-29],[37,-55],17,-.28,
    'Tussen marktkramen en kerkgangers liepen ook soldaten. Hier bij de Martinikerk zat de Hoofdwacht van het garnizoen. Het gebouw bleef eeuwenlang herkenbaar naast de toren. In 1945 brandde het uit. In 1956 werden de resten gesloopt.',
    'Op de latere archieffoto is de positie ten opzichte van de Martinitoren goed te zien. De groep voor de deur is een alledaags tafereel, geen vastgelegde wachtwisseling.',
    ['Nationaal Archief · de Hoofdwacht','https://www.nationaalarchief.nl/onderzoeken/fotocollectie/3cc49850-4f46-87cd-d7fc-66abc7f1a728'])
]};
export const belegering={id:'1672',naam:'1672 · Bommen Berend',haltes:[
  halte('De aanval uit het zuiden','Juli en augustus 1672',[194,486],[367,742],133,-.41,
    'De bruggen bij de Herepoort en Oosterpoort zijn opgehaald. De wagens op de zuidelijke wegen zijn verdwenen. Kijk over de Oosterdwinger naar de Hondsrug. De Groningers hadden veel lager gelegen land onder water gezet. Hier bleef de grond droog. Juist langs de Hereweg en de Oosterweg naderden de troepen van Münster en Keulen.',
    'Dit scenario legt de zuidelijke belegeringswerken over de stad van 1650. De kaart van Haubois toont het terrein vóór het beleg. De stand van de bruggen is een aanname. De inundaties en veranderingen elders in de stad zijn niet ingetekend.',rug,leger),
  halte('De zigzag naar de stad','De werken van Münster',[396,868],[351,741],61,-.39,
    'Vanuit het veld zie je de opgegooide aarde van de naderingsloopgraven. De knikken gaven dekking tegen vuur in de lengte van de gang. Zoek op de kaart uit Utrecht de Münsterse werken tussen de twee wegen en de Keulse werken aan de andere kant van de Oosterweg.',
    'De twee groepen loopgraven volgen het patroon van de belegeringskaart. Hun lijnen zijn schetsmatig en de grond is in het model niet uitgegraven.',leger),
  halte('Bommen Berend','Bij de Keulse werken',[611,654],[601,631],12,-.38,
    'De bijnaam van de bisschop van Münster, Christoph Bernhard von Galen, verwijst naar de bommen die op de stad vielen. Een mortier wierp ze in een hoge boog over de wallen. Je ziet hier een batterij achter gevlochten schanskorven vol aarde.',
    'De prent van het beleg toont de beschieting. De mortieren, de korven en de plaats van elk stuk zijn een invulling.',plaat,leger,ontzet),
  halte('De wacht krijgt hulp','Op de zuidelijke borstwering',[280,561],[286,573],11,-.33,
    'Onder bevel van Carl von Rabenhaupt hielden de verdedigers stand. Ook studenten namen de wapens op. Na het beleg sprak hoogleraar Maresius de studenten toe. Hij hoopte dat ze na het inleveren van hun wapens ook de regels van de academie weer zouden volgen.',
    'De extra bemanning laat het verschil met een gewone dag zien. De universiteitsbronnen plaatsen geen specifieke student bij dit kanon.',rug,ontzet),
  halte('Geen gesloten ring','Bevoorrading aan de noordkant',[-563,-147],[-665,-82],62,-.43,
    'De aanvallers kregen de stad niet helemaal omsingeld. Aan de noordkant bleven voedsel, materieel en versterkingen binnenkomen. Kijk vanaf de Noorderhaven terug naar de stad. Veel huizen aan deze kant lagen buiten het bereik van de vijandelijke kanonnen.',
    'De schuiten in het noorden verbeelden de aanvoer. In deze scène liggen de zuidelijke handelsroutes stil en blijven de gewone marktwagens weg. Welke vracht op welke dag aankwam is onbekend.',rug),
  halte('De ochtend van het ontzet','28 augustus 1672',[475,624],[303,457],92,-.37,
    'Op 28 augustus bleek de vijand vertrokken. De loopgraven bleven achter. Groningen viert het ontzet nog ieder jaar op die datum. Keer terug naar 1650 om dezelfde stad zonder belegeringswerken te zien.',
    'De lege werken verbeelden de aftocht. De kaart laat het verloop van de loopgraven zien. Welke spullen achterbleven is hier niet bekend.',leger,ontzet)
].map((q,i,haltes)=>({...q,beleg:true,ontzet:i===haltes.length-1}))};
