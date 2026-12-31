// De kaartversie heeft alleen gegevens nodig, geen Three.js of 3D-bouwstap.
import { VERLAAT } from './vaarten.js';
import { SCHOOL, TUIN } from './erven.js';
import { STAD } from './stadkaart.js';

const munting = ['Universiteit van het Noorden, deel 1, p. 145–146', 'https://pure.rug.nl/ws/portalfiles/portal/626424628/Universiteit_van_het_Noorden1.pdf#page=147'];
const markt = ['De Verhalen van Groningen, de markten', 'https://www.deverhalenvangroningen.nl/alle-verhalen/350-jaar-groninger-markt'];
const kaart = ['Haubois, Groninger Archieven 2376_064', 'https://hdl.handle.net/21.12105/7adf95bb-7afb-2925-76cd-b9c2a943536d'];
const helling = ['Geopark De Hondsrug, de hoge en lage kade', 'https://www.dehondsrug.nl/oertoer/rijk-aan-prehistorische-monumenten/'];
const peil = ['Groningen Toen, publieke gezondheid', 'https://www.groningentoen.nl/geschiedenis/onderzoek-publieke-gezondheid-groningen-3/'];
const prent = (pad, datum, beschrijving, id) => ({
  beeld: 'bron/beeldbank/' + pad + '.jpg', datum, beschrijving,
  archief: ['Groninger Archieven · ' + pad.split('/').pop(), 'https://hdl.handle.net/21.12105/' + id]
});
const haubois = { beeld: 'haubois.jpg', datum: '17e eeuw', beschrijving: 'Plattegrond van Egbert Haubois. Let op de richting van de straten. Het noorden ligt hier schuin.', archief: kaart };
const oost = prent('markt/1173_0068_0119', 'voorstelling van 1643', 'Tien panden aan de oostwand. Volg de toppen en tel de raamassen per huis.', '64a2c0f6-4a00-6bb7-02b9-48777f4b329d');
const breede = {
  n: 'Brede Merckt', sub: 'handel aan de oostwand', p: [62, -10], oog: [44, 1], k: .18, R: 9, h: 12,
  t: 'Aan de oostkant koop je koren. Loop met je blik langs de zuidkant van het plein. Tussen de Oosterstraat en de Gelkingestraat staan slagers. Verderop, richting Herestraat, vind je boter.',
  let2: 'Handel per straatvak is overgeleverd. De grenzen en kraampjes zijn geschat. De stad regelde de weekmarkt in 1666, zestien jaar na onze wandeling.',
  bron: [markt], prent: oost
};
const staten = {
  n: 'De Statenzaal', sub: 'van school naar vergaderzaal', p: SCHOOL.punt(14.5, 4), oog: SCHOOL.punt(14.5, -6.5), k: .32, R: 8, h: 13,
  t: 'Op 16 juni 1602 vergaderden de Staten hier voor het eerst, in de verbouwde Sint Maartensschool. Deze bestuurders zouden ook geld beschikbaar stellen voor Muntings tuin.',
  let2: 'Je staat aan de kant van de Singelstraat. De lange vleugel met zadeldak is gebaseerd op het gebouwtype. Ramen, ingang en geveldetails zijn ingevuld.',
  bron: [['Provincie Groningen, geschiedenis', 'https://www.provinciegroningen.nl/over-groningen/provinciehuis/'], ['Rijksmonument 18559', 'https://monumentenregister.cultureelerfgoed.nl/monumenten/18559'], munting],
  prent: prent('martini/1173_0070_0010', '1753–1756', 'Cornelis Pronk tekende het complex ruim een eeuw later, vanuit een andere hoek.', '04e438db-eda3-69a3-1558-9dca6e6d1105')
};
const hortus = {
  n: 'De tuin van Munting', sub: 'Rosen straet', p: TUIN.punt(17, 15), oog: TUIN.punt(17, 1.8), k: -.09, R: 11, h: 3,
  t: 'In 1626 kocht Munting hier een huis met tuin. Vanaf 1642 mochten studenten er leren. Zijn gedrukte lijst van 1646 telt zo’n tweeduizend planten. Loop tussen de bedden door naar het droogrek.',
  let2: 'De straat is bekend. Het perceel, de kruiden en de tuinman zijn een invulling. De Staten stelden pas in 1656 geld beschikbaar voor een verwarmde kas.',
  bron: [munting, ['RUG, de Oude Hortus', 'https://www.rug.nl/gmw/organisation/addresses-and-opening-hours/building--information/oudehortus']], prent: haubois
};
const kade = {
  n: 'Hoge der A', sub: 'werken en wonen aan het water', p: [-540.3, 184.6], oog: [-546, 192], k: .22, R: 8, h: 12,
  t: 'Je bent vanaf de markt de flank van de Hondsrug af gekomen. Zoek de luiken boven elkaar en de balk bovenaan. Met een touw en katrol kon de koopman zijn waar naar de zolder hijsen.',
  let2: 'Tien modelpanden verbeelden een mogelijke straatwand. De registers beschrijven veel latere gevels. De perceelbreedtes, kappen en het hoogteverschil zijn geschat.',
  bron: [helling, ['Onderzoek naar de panden', 'https://github.com/jeroenhut/Groningenin1650/blob/main/docs/BRONNEN.md#hoge-der-a']],
  prent: prent('stad/1173_0080_0141', '1773', 'J. Bulthuis, Hoge der A met visbanken. Vergelijk de kade met het model. De prent toont een later straatbeeld.', 'f1d2f40e-2ecb-1466-4d66-cf308e393ce4')
};
export const PLEKKEN = [breede, staten, hortus, kade];
export const ROUTES = [
  { naam: 'De tuin van de apotheker', haltes: [
    { ...breede, n: 'De apotheker op de markt', t: 'Tussen kooplieden en klanten dreef Hendrik Munting zijn apotheek aan de Brede Merckt. Waar leerde een student welke plant hij in handen had? Reis mee naar de tuin van de apotheker.',
      let2: 'Muntings apotheek lag aan het plein. Welke deur van hem was, weten we niet. Je kijkt naar de oostwand vanwege de bewaarde geveltekening.', bron: [munting, markt] },
    staten,
    { n: 'Studeren in de Broerstraat', sub: 'het Academiegebouw', p: [-305,-42], oog: [-301,-34], k: .27,
      t: 'In deze oude kloostergebouwen begon in 1614 de Groningse universiteit. Een lijst met plantennamen helpt bij het leren. Voor de vorm van een blad of de geur van een kruid moet je de stad door.',
      let2: 'De universiteit en de plantenlijst zijn gedocumenteerd. De twee studenten bij het gebouw zijn een verbeelde ontmoeting.',
      bron: [['RUG, het begin van de universiteit', 'https://www.rug.nl/museum/history/articles/1600-1700'], munting],
      prent: prent('stad/1173_0079_0002', '1700–1800', 'Latere tekening van het zeventiende-eeuwse Academiegebouw in de Broerstraat.', '3b5acc0b-b081-a577-5804-2f93519e8cef') },
    hortus
  ] },
  { naam: 'Van de markt naar de A', haltes: [
    breede,
    { n: 'De Vismarkt', sub: 'westwaarts naar de A', p: [-362,253], oog: [-170,151], k: .1,
      t: 'Kijk over de kramen naar de A-kerk. Vanaf het brede plein gaat de handelsweg door de Brugstraat omlaag naar de haven. De torenspits die je hier ziet, ging in 1671 verloren.',
      let2: 'De prent is jonger dan de brand. Vergelijk vooral de richting van het plein en het silhouet van de kerk.',
      bron: [kaart, helling], prent: prent('vismarkt/1173_0064_0126', '1754', 'Cornelis Pronk, de Vismarkt met de A-kerk op de achtergrond.', 'd7d0c211-f6b7-7980-7744-9a559a8fb592') },
    kade,
    { n: 'Zoet en brak water', sub: 'verlaat bij de Visserbrug', p: VERLAAT[0].p, oog: [-550,158], k: -.15,
      t: 'Aan de havenkant kon het water uit zee opkomen. De sluis hield het brakke water tegen. Voor de brouwers in de stad was zoet water kostbaar.',
      let2: 'Het verlaat wordt in 1636 geplaatst. De vorm is een interpretatie. De waterstanden zijn ontleend aan latere beschrijvingen. In het model duurt een getij tien minuten.',
      bron: [kaart, peil], prent: haubois },
    { n: 'De scheepstimmerwerf', sub: 'werken aan de haven', p: STAD.werf, oog: [-680,-133], k: -.04,
      t: 'Hier tekende Haubois een werf. Zoek overdag het schip op de helling en luister naar het timmeren. Langs de kades lopen dragers met vracht van en naar de schepen.',
      let2: 'De ligging volgt de kaart bij benadering. Werklieden, goederen, ritme en geluid vormen een nagebootste werkdag.',
      bron: [kaart], prent: prent('poorten/1173_0083_0094', '1750–1800', 'De Kranepoortenbrug met de beide kades. Deze prent toont de omgeving, niet het schip op de werf.', '7a87afa3-054a-54b6-dbb8-ecff771f7b66') }
  ] }
];
