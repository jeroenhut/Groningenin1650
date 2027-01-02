"""Maakt js/stadkaart.js en haubois.jpg: de hele stad binnen de wallen.

Bron voor wallen, dwingers, grachten, bruggen, poorten en molens: de kaart van Egbert Haubois, rond 1643
(bron/beeldbank/kaarten/2376_064.jpg). Straten: kruispunten uit het Nationaal Wegenbestand (PDOK, 30 december 2026).
De kaart is geijkt op ruim 45 van die kruispunten. Haubois-plekken staan in beeldpunten van een versie van 2000 breed.
Draaien na kaart.py: python gereedschap/stad.py
"""
import json, re, sys
import numpy as np
from pathlib import Path
from PIL import Image
from scipy.interpolate import RBFInterpolator
Image.MAX_IMAGE_PIXELS=None
HOOFD=Path(__file__).resolve().parent.parent
KAART=HOOFD/'bron/beeldbank/kaarten/2376_064.jpg'

# ---------- ijken: beeldpunt op Haubois -> plek nu ----------
C=np.array([(1092,900,242,378),(1168,897,329,314),(1158,752,416,444),(1168,735,434,465),(1140,795,361,424),(1260,780,492,349),(1212,828,410,359),(1046,742,317,559),(876,678,232,759),(832,828,64,675),(786,930,-60,612),(966,560,442,756),(1097,575,514,631),(1278,558,676,530),(1387,622,740,367),(1550,670,830,198),(1350,675,636,357),(1412,855,582,161),(1360,827,541,235),(1500,850,642,96),(1632,872,716,-19),(1420,920,509,111),(1316,870,461,224),(1393,965,444,74),(1295,935,389,192),(1466,1003,478,-14),(1535,1035,494,-93),(1192,945,282,246),(1190,1008,218,202),(1188,1070,156,168),(988,1275,-150,148),(690,805,-37,808),(607,790,-100,891),(735,655,123,919),(655,635,69,1003),(560,617,13,1092),(525,780,-161,973),(795,667,173,847),(668,890,-130,747),(588,868,-179,838),(512,853,-228,927),(1585,478,1033,334),(755,815,11,743),(1430,1110,327,-83),(1345,1230,141,-80),(1247,1300,34,-45),(1488,895,565,22)],float)
IJKPUNTEN,g=C[:,:2].copy(),C[:,2:];w=np.ones(len(g));M=np.c_[IJKPUNTEN,np.ones(len(g))]
for _ in range(30): AF=np.linalg.lstsq(M*w[:,None],g*w[:,None],rcond=None)[0];e=np.hypot(*(M@AF-g).T);w=1/np.maximum(1,e/15)**.5
RESIDU = g-M@AF
f=RBFInterpolator(IJKPUNTEN,RESIDU,kernel='linear',smoothing=30)
IJKPUNTEN.setflags(write=False)
def T(q):
    q=np.asarray(q,float).reshape(-1,2);d=np.array([np.min(np.hypot(*(IJKPUNTEN-p).T)) for p in q]);k=np.clip(1-(d-60)/170,0,1)[:,None]  # ver van ijkpunten telt alleen schaal en draaiing
    return np.c_[q,np.ones(len(q))]@AF+f(q)*k
print('ijking: %.3f m per beeldpunt, afwijking mediaan %.0f m, 90%% binnen %.0f m'%(np.hypot(*AF[0]),np.median(e),np.percentile(e,90)))

# ---------- wal: waterlijn aan de veldzijde, rechtsom vanaf de Boteringepoort ----------
WAL=[(359.5,753),(360.5,699),(323,687),(301,597),(401,584),(421,613),(523,538),(506,514),(537,432),(616,454),(632,481),(743,440),(733,413),(776,339),(851.5,383),(856,407),(971.5,378),(967,347),(1015,279),(1073.5,327),(1086,360.5),(1204,341),(1206,314),(1264,251),(1323,314),(1327,343),(1439.6,358.5),(1441.5,329),(1519,299),(1560,370),(1551,399),(1638,456),(1670,440),(1760,466),(1718,556),(1689,552.6),(1675.5,640),(1667,686),(1695,690.5),(1726,745),(1671,813),(1648,809),(1645,901),(1673,902),(1716,992),(1649,1039),(1611,1024.6),(1575,1113.5),(1600,1123),(1627,1215),(1543,1235),(1520,1220),(1468,1287),(1489,1303),(1484,1402),(1389,1384),(1368,1360),(1305,1393),(1320,1403),(1275,1488),(1198,1436),(1196,1412),(1089,1408),(1080,1437),(1017,1488),(974,1412),(988,1384),(936,1356),(872,1326),(853,1352),(780,1383),(759,1298),(773,1264),(714,1237),(659,1209.5),(644,1231.6),(576,1268.5),(548.5,1182),(563,1152),(478.5,1090),(454.5,1115.5),(375,1101),(389,1009),(408,1005),(351,905.6),(322,924),(241,874),(301.6,804),(344,800)]

# ---------- grachten: hartlijn op Haubois en breedte in meters ----------
WATER={'Schuitendiep':([(1690,650),(1665,651),(1645,660),(1600,674),(1550,671),(1490,660),(1440,648),(1400,630),(1385,619),(1345,590),(1285,559),(1215,545),(1120,522),(1080,512),(1050,520),(1008,540),(966,561),(925,582),(903,607),(888,640),(877,678)],16),
'Loopende Diep':([(877,678),(866,740),(852,790),(838,828),(815,880),(787,930)],18),'Haven':([(787,930),(777,985),(765,1050),(755,1120),(746,1190),(735,1228),(715,1280),(670,1318),(620,1360),(560,1500)],24),
'A':([(748,1192),(790,1207),(850,1222),(895,1217),(925,1224),(957,1250),(987,1276),(1010,1300),(1045,1340),(1070,1375),(1095,1410),(1135,1470),(1200,1560)],17),'Zuiderdiep':([(1052,1352),(1100,1337),(1180,1318),(1247,1300),(1300,1283),(1345,1232),(1390,1160),(1428,1112),(1442,1080),(1463,1003),(1480,930),(1495,880),(1507,843),(1505,790),(1490,740),(1475,700),(1475,662)],11),
'Damsterdiep':([(1765,60),(1700,300),(1652,430),(1632,455),(1612,480),(1600,530),(1592,600),(1583,632),(1578,672)],14),'Boterdiep':([(400,400),(430,440),(480,510),(505,545),(560,575),(652,581),(760,588),(826,592)],11),'Oude stadsgracht':([(1345,464),(1400,457),(1425,450),(1452,464),(1485,488),(1530,480)],11)}
WIJK=dict(tuin=[(470,680),(440,870),(440,1000),(510,960),(600,1000),(560,1030),(700,960),(560,680),(610,700),(860,500),(1420,1230),(1390,1220),(800,560),(620,1060)],bleek=[(930,480),(1000,440),(1080,420),(1180,400),(1300,420),(1340,430),(1390,430),(1480,430),(1240,400),(900,440)],leer=[(1120,470),(1180,1355)],werf=[(720,1120),(700,1100)],open=[(640,480),(720,500),(700,450),(1290,1330)])

# Kaart en vaarlijnen gebruiken exact dezelfde plaatselijke vervorming als de oevers.
def werk_projectie_bij(uit):
    a=IJKPUNTEN
    n=len(a)
    k=-np.linalg.norm(a[:, None]-a,axis=2)+30*np.eye(n)
    v=np.ones((n,1))
    coef=np.linalg.solve(np.block([[k,v],[v.T,np.zeros((1,1))]]),np.vstack([RESIDU,[0,0]]))
    # Centraal nulpunt en oriëntatie van kaart.py, afgerond op centimeters.
    def projecteer(p):
        return [[round(float(x-395),2),round(float(385-y),2)] for x,y in T(p)]
    uit.update(vaart=[dict(n=k,p=projecteer(v[0]),b=v[1]) for k,v in WATER.items()],
               artil=projecteer([(1230,486)])[0],tolk=projecteer([(1192,506),(1240,520)]),
               werf=projecteer([(705,1118)])[0],wijk={k:projecteer(v) for k,v in WIJK.items()},
               ijking=[AF.tolist(),coef[-1].tolist(),np.c_[a,coef[:-1]].tolist()])
    uit.pop('naarprent',None)
    uit.pop('naarwereld',None)

STAART='\n// Handwerk voor het gebied tussen Boterdiep en Turfsingel.\nimport { herstel } from \'./noordkwartier.js\';\nherstel(STAD);\n'
def schrijf(uit):
    werk_projectie_bij(uit)
    (HOOFD/'js/stadkaart.js').write_text('// Gemaakt door gereedschap/stad.py naar de kaart van Haubois (rond 1643) en de straten van nu. Niet met de hand wijzigen.\n// Meters vanaf het midden van de Grote Markt: x = oost, z = zuid.\nexport const STAD = '+json.dumps(uit,allow_nan=False,separators=(',',':')).replace('{"id"','\n{"id"').replace('{"oud"','\n{"oud"')+';\n'+STAART,encoding='utf-8')

# Snel herstel op de bestaande ondergrond. Bij wijzigingen aan prent, water of
# ijkpunten moet de volledige generator draaien om ook de oevers te verplaatsen.
if '--projectie' in sys.argv:
    tekst=(HOOFD/'js/stadkaart.js').read_text(encoding='utf-8')
    bestaand=json.loads(tekst.split('export const STAD = ')[1].split('\n// Handwerk')[0].strip().rstrip(';'))
    if not np.allclose((T(WAL)-[395,385])*[1,-1],bestaand['wal'][0],rtol=0,atol=.0051):
        sys.exit('Wal wijkt af. Bouw de volledige stad opnieuw.')
    schrijf(bestaand)
    sys.exit(0)

from shapely.geometry import Polygon, LineString, Point, MultiPolygon
from shapely.ops import unary_union
exec((HOOFD/'gereedschap/kaart.py').read_text(encoding='utf-8').split('# ---------- prent op het straatnet')[0].replace('Path(__file__).resolve().parent.parent','HOOFD'))
wal=T(WAL);walp=Polygon(wal);assert walp.is_valid
if not walp.exterior.is_ccw: pass
def verstek(P,d):  # elk hoekpunt schuift langs zijn verstek naar binnen
    P=np.asarray(P);n=len(P);s=1 if Polygon(P).exterior.is_ccw else -1;R=[]
    for i in range(n):
        u=P[i]-P[i-1];v=P[(i+1)%n]-P[i];u/=np.hypot(*u);v/=np.hypot(*v);nu=np.array([-u[1],u[0]])*s;nv=np.array([-v[1],v[0]])*s;m=nu+nv;k=max(.35,(m@nu));R.append(P[i]+m*d/k)
    return np.array(R)
BREED=30.;binnen=Polygon(verstek(wal,BREED)).buffer(0)
if binnen.geom_type!='Polygon': binnen=max(binnen.geoms,key=lambda q:q.area)
gracht=walp.buffer(52,join_style=1)

water={k:LineString(T(v[0])).buffer(v[1]/2,cap_style=1) for k,v in WATER.items()}
water['Werf']=Polygon(T([(683,1130),(735,1146),(735,1205),(676,1183)]))
water['Artilleriehuis']=Polygon(T([(1192,440),(1268,452),(1250,533),(1175,515)])).difference(Polygon(T([(1206,452),(1254,461),(1240,520),(1192,506)])))
binnenwater=unary_union([water[k] for k in water]).intersection(walp.buffer(60)).buffer(.01)
# ---------- straten: kruispunten van nu, breedte in meters; oud = naam op Haubois ----------
Sx=lambda s:[tuple(map(float,q.split(','))) for q in s.split(';')]
NIEUW=[l.split('|') for l in '''Muir straet|Muurstraat|93,628;40,601;-35,559|6
Visser straet|Visserstraat|-16,521;-85,484;-197,424;-237,399|7
De Laan|De Laan|-69,309;-109,346;-197,424;-221,455|7
Hoeck straet|Hoekstraat|-35,559;-112,515;-221,455|6
Turftoren straet|Turftorenstraat|20,335;-69,309;-147,274|7
Out Kijk int Jat straet|Oude Kijk in 't Jatstraat|89,319;51,386;43,399;31,420;-16,521;-35,559;-51,591|9
Suicker straet|Stoeldraaierstraat|89,319;105,287;141,202|8
Cromme Elleboge|Grote Kromme Elleboog|89,319;49,307;20,335|7
Cleine Cromme Elleboge|Kleine Kromme Elleboog|51,386;-1,378;20,335|6
|Akerkstraat|49,307;51,170|6
|Lutkenieuwstraat|-69,309;-13,150|6
A kerckhoff|Akerkhof|141,202;51,170;-13,150;-3,86;61,112;156,168|11
Brugge straet|Brugstraat|-13,150;-134,147|10
|Schuitemakersstraat|-3,86;-132,72|7
Munnicke holm|Munnekeholm|-3,86;36,-26;34,-38|10
|Reitemakersrijge|32,-34;-28,-13;-107,20|7
|Torenstraat|36,-26;150,-44|7
Schoolholm|Schoolholm|61,112;124,17;141,-70|9
|Folkingedwarsstraat|208,53;124,17|6
Folckinge straet|Folkingestraat|156,168;177,121;208,53;239,-25;250,-71|9
Haddinge straet|Haddingestraat|218,202;238,169;248,146;311,0;321,-63|9
|Haddingedwarsstraat|177,121;248,146|6
|Pelsterdwarsstraat|238,169;299,200|6
Pelsers straet|Pelsterstraat|330,140;376,49;388,27;410,-26|9
Nieu stadt|Nieuwstad|388,27;311,0;239,-25;150,-44|8
|Kleine Pelsterstraat|376,49;444,74|6
Carolie wegh|Carolieweg|444,74;509,111;582,161|8
|Bruine Ruiterstraat|396,8;460,37|6
Heer straet|Herestraat|439,86;444,74;460,37;474,-6;494,-93|11
Gelkinge straet|Gelkingestraat|491,163;509,111;534,67;556,30|8
|Burchtstraat|534,67;623,115|6
Ooster straet|Oosterstraat|580,164;623,115;640,99|11
|Kleine Peperstraat|582,161;647,202;708,208|7
Butjes straet|Butjesstraat|289,622;238,603;189,576;132,549|7
Hardewiker straet|Hardewikerstraat|263,692;201,677;155,656;93,628|7
|Kleine Butjesstraat|238,603;201,677|5
|Pausgang|155,656;189,576|5
Ebbinge straet|Oude Ebbingestraat|289,622;263,692;232,759|11
Botteringe straet|Oude Boteringestraat|152,515;132,549;93,628;64,675|11
Hoff straet|Hofstraat|263,692;340,690;423,677|8
Catten hagen|Kattenhage|410,626;423,677;442,756|8
Turff straet|Turfstraat|501,609;514,631;545,690|7
|Ruiterstraat|327,-83;337,-114;355,-165|8
Raam straet|Raamstraat|494,-93;431,-102;337,-114|7
Prince straet|Prinsenstraat|494,-93;544,-60;581,-28;676,30|8
|1e Drift|544,-60;520,5|6
|2e Drift|553,32;581,-28;602,-68;611,-95|7
|Kleine Raamstraat|412,-34;431,-102|6
Heer straet|Herestraat|494,-93;512,-168|11
|Jonkerstraat|38,-51;8,-140|7
|Driemolendrift|141,-80;149,-150|7
Raede merckt|Rademarkt|640,99;674,47;716,-19|20
Kleine Meulen straet|Kleine Molenstraat|810,128;847,87|6
Kosters gang|Kostersgang|674,47;754,90;781,107;810,128;845,153|6
|Moeskersgang|781,107;809,59|5
Steentil straet|Steentilstraat|645,97;721,139;783,174;826,196|9
|Kleine Steentilstraat|783,174;810,128|6
|Battengang|754,90;721,139|5
Nieuwe Poel straet|Nieuweweg|740,367;799,362;921,346;1034,332|9
Damster diep|Damsterdiep|826,200;847,206;918,254;948,275;1040,334|10
Tuin straet|Tuinstraat|743,404;810,446;870,482;940,525|7
|Mussengang|799,362;810,446|6
|Agricolastraat|921,346;882,460;870,482;794,608;766,650|7
|Pluimerstraat|814,271;900,331;921,346|6
Grote gang|Grote Gang|830,246;892,287;933,264|6
|Nieuwe Sint Jansstraat|680,536;794,608;850,645|8
Galge wegh|W.A. Scholtenstraat|448,769;482,816;547,905|7
Taarmeniers|Bloemstraat|305,826;430,896;500,935|7
Nieuwe Ebbinge straet|Nieuwe Ebbingestraat|232,759;173,847;123,919;69,1003;13,1092;-26,1165|13
Nieuwe Botteringe straet|Nieuwe Boteringestraat|64,675;11,743;-37,808;-100,891;-161,973;-258,1115|13
Nieuwe Jat straet|Nieuwe Kijk in 't Jatstraat|-60,612;-130,747;-179,838;-228,927;-264,994;-305,1060|11
|Kleine Leliestraat|-37,808;-130,747|8
Lelien straet|Grote Leliestraat|-130,747;-301,634;-370,595|10
Cleine Rosen straet|Kleine Rozenstraat|-100,891;-179,838|8
Rosen straet|Grote Rozenstraat|-179,838;-385,717|10
|Kleine Kruisstraat|-161,973;-228,927|8
Kruid laan|Grote Kruisstraat|-228,927;-395,820|10
|Kleine Appelstraat|-264,994;-207,1034|8
Suider kerck straet|Zuiderkerkstraat|123,919;74,883;-37,808|11
Noorder kerck straet|Noorderkerkstraat|69,1003;16,969;-100,891|11
Violen straet|Violenstraat|13,1092;-56,1045;-161,973|10
Merckt straet|Marktstraat|173,847;74,783;11,743|13
Koren straet|Korenstraat|123,919;189,964|9
Haver straet|Pijpstraat|69,1003;126,1042|9
Rijp straet|Brouwerstraat|13,1092;55,1120|8
|Wipstraat|173,847;245,898|9
Haven straet|Havenstraat|-208,559;-266,658|7
|Zoutstraat|-246,538;-301,634|7
A straet|Astraat|-150,148;-202,150;-230,143;-287,158|11
|Sledemennerstraat|-202,150;-216,248;-300,345|7
Bij de Soutketel|Dwarsstraat|-182,273;-216,248|6
|Westerhavenstraat|-230,141;-203,49;-172,-20|7'''.split('\n')]
NIEUW=[(o,n,Sx(p),float(b)) for o,n,p,b in NIEUW]+[('Broer straet','Broerstraat',[(125,437),(43,399)],8.)]
assen=[(o,n,[tuple(map(float,q)) for q in p],8.) for o,n,p in STRATEN]+NIEUW

def dwars(naam,p,vak=None):  # brug: middelpunt en richting haaks op het water
    c=T([p])[0];best=None
    for k,(l,b) in WATER.items():
        L=LineString(T(l));d=L.distance(Point(c))
        if best is None or d<best[0]: best=(d,L,b)
    d,L,b=best;s=L.project(Point(c));m=np.array(L.interpolate(s).coords[0]);u=np.array(L.interpolate(s+2).coords[0])-np.array(L.interpolate(max(0,s-2)).coords[0]);u/=np.hypot(*u);return dict(n=naam,p=m,r=(-u[1],u[0]),b=b)
BRUG=[('Maagdenbrug',(966,560)),('Sint Jansbrug',(1280,558)),('Poelebrug',(1387,622)),('Steentilbrug',(1550,670)),('Ebbingebrug',(877,680)),('Boteringebrug',(838,828)),("Kijk in 't Jatbrug",(787,930)),('A-brug',(987,1276)),('Visserbrug',(895,1217)),('Museumbrug',(1088,1340)),('Munnekeholmbrug',(1247,1300)),('Driemolenbrug',(1345,1232)),('Ruiterbrug',(1428,1112)),('Herebrug',(1463,1003)),('Gelkingebrug',(1490,895)),('Oosterbrug',(1507,843)),('Korte brug',(1475,672)),('Damsterbrug',(1583,632)),('Boterdiepbrug',(652,581)),('Blauwe pijp',(575,576))]
brug=[dwars(*q) for q in BRUG]
# bruggen schuiven naar de plek waar een straat het water kruist; anders komt er een stukje straat bij
gebruikt=set();LIJN={k:LineString(T(v[0])) for k,v in WATER.items()}
def zijde(L,q): s_=L.project(Point(q));a,b=np.array(L.interpolate(max(0,s_-2)).coords[0]),np.array(L.interpolate(s_+2).coords[0]);u=(b-a)/np.hypot(*(b-a));return np.array(L.interpolate(s_).coords[0]),np.array([-u[1],u[0]])
for i,(o,n,P,br) in enumerate(assen):
    if not (o or n): continue
    for k,L in LIJN.items():
        h=LineString(P).intersection(L)
        for m in [q for q in getattr(h,'geoms',[h]) if not q.is_empty and walp.buffer(-32).contains(q)]:
            c=np.array(m.coords[0]);w=min((z for z in range(len(brug)) if z not in gebruikt),key=lambda z:np.hypot(*(brug[z]['p']-c)),default=None);_,nr=zijde(L,c);l=LineString(P);t=l.project(m);sd=np.array(l.interpolate(t+3).coords[0])-np.array(l.interpolate(max(0,t-3)).coords[0]);sd/=np.hypot(*sd);r_=sd if abs(sd@nr)>.86 else nr
            if w is not None and np.hypot(*(brug[w]['p']-c))<60: brug[w].update(p=c,r=tuple(r_),b=WATER[k][1]/abs(r_@nr));gebruikt.add(w)
            elif not any(np.hypot(*(z['p']-c))<14 for z in brug): brug.append(dict(n='',p=c,r=tuple(r_),b=WATER[k][1]/abs(r_@nr)));gebruikt.add(len(brug)-1);print('extra brug',o or n,k,c.round())
for z,q in enumerate(brug):
    p_,r_=q['p'],np.array(q['r']);W_=unary_union(list(water.values()));pt=[]
    for sg in (-1,1):
        a_=p_+r_*sg*(q['b']/2+9);best=None
        for o,n,P,br in assen:
            l=LineString(P);e_=l.interpolate(l.project(Point(a_)));v=LineString([a_,e_.coords[0]])
            if v.length>.5 and v.intersection(W_).length>.3: continue
            if best is None or v.length<best[0]: best=(v.length,tuple(e_.coords[0]))
        pt.append((tuple(a_),best))
    if z not in gebruikt: print('verbind',q['n'],[None if b_ is None else int(b_[0]) for a_,b_ in pt])
    if z in gebruikt and all(b_ and b_[0]<3 for a_,b_ in pt): continue
    lijn_=[x for x in ([pt[0][1][1]] if pt[0][1] and 1<pt[0][1][0]<70 else [])+[pt[0][0],pt[1][0]]+([pt[1][1][1]] if pt[1][1] and 1<pt[1][1][0]<70 else [])]
    NIEUW.append(('',q['n'],lijn_,7.));assen.append(NIEUW[-1])
# ---------- poorten: haaks op de wal, met een weg naar de dichtstbijzijnde straat ----------
def poort(naam,p,uit,water=False):
    c,u=T([p,uit]);r=(u-c)/np.hypot(*(u-c));L=walp.exterior;h=LineString([c-r*60,c+r*60]).intersection(L);h=getattr(h,'geoms',[h]);h=min(h,key=lambda q:q.distance(Point(c)));m=np.array(h.coords[0]);k=min(range(len(wal)),key=lambda i:LineString([wal[i],wal[(i+1)%len(wal)]]).distance(Point(m)));a,b=wal[k],wal[(k+1)%len(wal)];q=(b-a)/np.hypot(*(b-a));t=np.clip((m-a)@q,9,np.hypot(*(b-a))-9);nr=np.array([q[1],-q[0]]);nr=nr if nr@r>0 else -nr;return dict(n=naam,p=a+q*t,r=nr,w=water)
POORT=[('Ebbingepoort',(470,560),(420,505)),('Boteringepoort',(360,748),(270,738)),('A-poort',(945,1360),(922,1408)),('Heerepoort',(1590,1075),(1645,1100)),('Oosterpoort',(1648,856),(1720,866)),('Steentilpoort',(1622,447),(1650,395)),('Kranepoort',(757,1255),(765,1320))]
poorten=[poort(*q) for q in POORT]
for q in poorten:
    c=q['p']-q['r']*(BREED+5);L=min((LineString(p) for o,n,p,b in assen),key=lambda l:l.distance(Point(c)));e=L.interpolate(L.project(Point(c))).coords[0]
    NIEUW.append(('','',[tuple(q['p']+q['r']*2),tuple(c),e],8.));assen.append(NIEUW[-1])
ends=[(o or n,e) for i,(o,n,p,b) in enumerate(assen) for e in (p[0],p[-1]) if min(LineString(z[2]).distance(Point(e)) for j,z in enumerate(assen) if j!=i)>3]
print('losse straateinden:',[(k,tuple(int(v) for v in e)) for k,e in ends])
# ---------- open plekken ----------
vis=Polygon([(288,292),(241,266),(186,236),(142,216),(128,196),(150,160),(182,172),(224,201),(247,215),(279,237),(308,261),(325,276),(342,298),(322,318)])
osse=Polygon(T([(772,752),(835,772),(800,888),(752,870)]))
akerkhof=Polygon([(141,202),(51,170),(-13,150),(-3,86),(61,112),(156,168)])
nkerk=Polygon([(108,908),(62,985),(16,957),(-84,889),(-34,822),(70,895)])
zkerk=Polygon(T([(1437,1147),(1488,1193),(1458,1226),(1402,1177)]))
walstraat=binnen.buffer(-9,join_style=2)
if walstraat.geom_type!='Polygon': walstraat=max(walstraat.geoms,key=lambda q:q.area)
oud={k:Polygon(v[0]) for k,v in B.items()}
markt=Polygon([B['B28'][0][1],B['B28'][0][3],B['B1'][0][5],B['B1'][0][4],B['B9'][0][0],B['B9'][0][1],B['B14'][0][7],B['B14'][0][0],B['B16'][0][5],B['B16'][0][0],B['B21'][0][1],B['B21'][0][0],B['B22'][0][5]]).buffer(3)
weg=[LineString(p).buffer(b/2+.6,cap_style=1,join_style=1) for o,n,p,b in assen]
kade=binnenwater.buffer(7.5,join_style=1)
vrij=unary_union(weg+[kade,vis,osse,akerkhof,nkerk.buffer(3),zkerk.buffer(2),markt,Polygon(KERKHOF).buffer(5)]+[q.buffer(4.2,join_style=2) for q in oud.values()])
rest=walstraat.difference(vrij).buffer(-1.5,join_style=2).buffer(1.5,join_style=2).simplify(1.2)
stuk=[q for q in getattr(rest,'geoms',[rest]) if q.area>160]
# soort van een plek: punten op Haubois
wp=[(k,T([p])[0]) for k,v in WIJK.items() for p in v]
centrum=Polygon(np.vstack([T(WATER['Schuitendiep'][0][4:]),T(WATER['Loopende Diep'][0][1:]),T(WATER['Haven'][0][1:5]),T(WATER['A'][0][:9]),T(WATER['Zuiderdiep'][0][1:])]))
blok=[];n=0
for q in sorted(stuk,key=lambda q:-q.area):
    if q.geom_type!='Polygon' or q.contains(Point(T([(1223,486)])[0])): continue
    q=Polygon(q.exterior).simplify(1.6);c=q.representative_point();binnenst=centrum.buffer(5).contains(c);tel={k:0 for k in WIJK}
    if not binnenst:
        d=sorted((Point(p).distance(q),k) for k,p in wp);soort=d[0][1] if d and d[0][0]<1 else ('voor' if q.area>250 else 'voor')
    else: soort='stad'
    if binnenst and (q.area<650 or q.buffer(12).contains(Point(470,462)) or q.intersects(Polygon([(424,440),(536,440),(536,520),(424,520)]))): continue  # snippers tussen het oude proefstuk, en de Martinikerk
    n+=1;blok.append(('N%d'%n,q,soort,binnenst))
# ---------- bruggen, poorten, molens ----------
MOLEN=[(586,530),(415,665),(378,845),(1487,385),(1458,495),(1624,730),(1598,945),(1522,1140),(1413,1290),(1440,1335),(1248,1375),(1035,1375),(828,1268),(864,1262),(615,1155),(1140,1500),(595,1320),(1905,620)]
molen=T(MOLEN);inw=[walp.buffer(-26).contains(Point(p)) for p in molen]
# molens binnen de wal moeten op het vlakke deel staan
for i,p in enumerate(molen):
    if walp.contains(Point(p)):
        k=walstraat.buffer(-7);k=max(getattr(k,'geoms',[k]),key=lambda q:q.area)
        if not k.contains(Point(p)): molen[i]=np.array(k.exterior.interpolate(k.exterior.project(Point(p))).coords[0])
mb=unary_union([Point(p).buffer(11) for p in molen]+[LineString([q['p']-q['r']*42,q['p']]).buffer(7) for q in poorten]+[Point(-176,150).buffer(10)]+[LineString([q['p']-np.array(q['r'])*(q['b']/2+16),q['p']+np.array(q['r'])*(q['b']/2+16)]).buffer(4.5) for q in brug])
nb=[]
for k,q,s,b in blok:
    d=q.difference(mb).buffer(-1.2,join_style=2).buffer(1.2,join_style=2).simplify(1.)
    for j,h in enumerate(getattr(d,'geoms',[d])):
        if h.area>170: nb.append((k+('abcdefgh'[j] if j else ''),Polygon(h.exterior),s,b))
blok=nb
print('blokken:',len(blok),{s:sum(1 for q in blok if q[2]==s) for s in ('stad','voor','tuin','bleek','leer','werf','open')},'wal %.0f m'%walp.length,'stad %.0f ha'%(walp.area/1e4))
# ---------- wegschrijven ----------
R=lambda q:W(q)
def ring(p): p=list(p.exterior.coords)[:-1];return R(p)
def delen(p): return [dict(p=ring(q),g=[R(list(h.coords)[:-1]) for h in q.interiors]) for q in getattr(p,'geoms',[p]) if q.geom_type=='Polygon' and q.area>3]
bw=binnenwater.intersection(walp)
straatvlak=unary_union(weg+[akerkhof,kade,vis,osse,nkerk,markt])
def rand(q):
    P=list(q.exterior.coords);return ''.join('g' if straatvlak.distance(LineString([P[i],P[i+1]]).interpolate(.5,normalized=True))<3.2 else 'x' for i in range(len(P)-1))
# loopstraten: stukken die door water, wal of een ouder blok lopen vallen weg
BR=unary_union([LineString([q['p']-np.array(q['r'])*(q['b']/2+4),q['p']+np.array(q['r'])*(q['b']/2+4)]).buffer(2.6,cap_style=2) for q in brug])
dicht=unary_union([walp.buffer(9).difference(binnen.buffer(-1)),binnenwater.buffer(1).difference(BR)]+[Polygon(v[0]).buffer(1.2) for v in B.values()]+[Polygon(akerkhof).intersection(LineString([(20,121),(106,164)]).buffer(16))]+[Point(p).buffer(8) for p in molen]+[Point(-176,150).buffer(9).difference(LineString([(-200,150),(-150,148)]).buffer(2.4))])
NW=[]
for o,nn,P,b_ in NIEUW:
    if not (o or nn): NW.append((o,nn,P,b_));continue
    d=LineString(P).difference(dicht)
    for q in getattr(d,'geoms',[d]):
        if q.length>8: NW.append((o,nn,list(q.coords),b_))
NIEUW=NW
open_=[ring(zkerk.buffer(2))]+[R(list(Point(p).buffer(11,4).exterior.coords)[:-1]) for p in molen]+[ring(water['Artilleriehuis'].buffer(5).convex_hull),ring(water['Oude stadsgracht'].buffer(4).simplify(1)),ring(water['Werf'].buffer(12))]
# ---------- hoe vol tekent Haubois het? inkt per vlak van 5 meter: daken zijn dicht gearceerd, tuinen niet ----------
from scipy.interpolate import LinearNDInterpolator
import scipy.ndimage as nd
X,Y=np.meshgrid(np.arange(150,1850,12),np.arange(170,1530,12));Q=np.c_[X.ravel(),Y.ravel()];terug=LinearNDInterpolator(T(Q),Q)
E0,E1,N0,N1=-580,1180,-340,1300;gx,gy=np.meshgrid(np.arange(E0,E1,8),np.arange(N1,N0,-8));z=np.nan_to_num(terug(np.c_[gx.ravel(),gy.ravel()])).reshape(gx.shape+(2,))
mx,my=[nd.zoom(z[...,i],16,order=1,grid_mode=True,mode='nearest') for i in (0,1)];im=np.asarray(Image.open(KAART).convert('L'));sch=im.shape[1]/2000
inkt=nd.gaussian_filter((nd.map_coordinates(im,[my*sch,mx*sch],order=1)<140).astype(np.float32),6.4);inkt=inkt[5::10,5::10];inkt=np.clip(np.round(inkt/.8*9),0,9).astype(int)
VOL=dict(x=E0-4-395,z=385-N1-4,n=inkt.shape[1],s=5,d=''.join(map(str,inkt.ravel())))
# ---------- tuinen, boomgaarden en hoven binnen de oude stad, met het oog afgelezen van de rechtgetrokken kaart ----------
# s = siertuin, m = moestuin en gemengd, b = boomgaard, o = open hof; meters oost,noord ten opzichte van RD 233450,581600
GROEN=[(l[0],[tuple(map(float,q.split(','))) for q in l[2:].split(';')]) for l in '''b|-98,412;-48,432;-34,410;-9,413;-104,383
s|-47,428;-28,438;-16,418;-34,409
b|-66,390;-12,408;0,388;-47,366
s|-104,380;-68,390;-48,365;-90,352
m|-165,392;-122,402;-108,385;-95,358;-118,352;-142,372
m|-150,418;-100,432;-95,422;-145,405
m|-97,441;-45,456;-40,445;-95,428
m|-78,338;-55,350;-45,335;-65,322
m|-185,448;-165,452;-160,438;-182,432
o|-250,418;-232,425;-225,408;-243,402
b|25,520;42,530;55,505;38,497
s|42,548;60,560;85,540;80,525;48,526
b|50,512;82,526;88,508;60,495
s|82,530;118,545;120,535;100,505;88,508
m|30,485;55,500;60,488;34,478
b|78,490;110,500;118,468;95,455
s|112,492;130,498;140,490;125,478
m|38,464;55,471;60,458;40,452
o|48,450;68,450;68,430;52,428
b|-12,262;30,275;42,250;-5,235
s|0,235;50,245;55,235;3,225
s|78,260;100,270;100,245;75,242
m|-95,245;-60,262;-40,250;-25,235;-50,205;-78,205;-98,225
s|-48,30;-5,47;2,12;-42,2
m|-68,22;-50,25;-48,0;-62,2
m|-62,95;-52,98;-52,62;-62,62
s|38,45;60,68;72,65;78,20;50,10;36,28
m|72,52;85,55;105,22;78,20
m|78,20;105,18;122,0;118,-8;75,-10;55,-8;52,8
m|75,-12;148,-22;150,-45;78,-42
m|150,115;170,108;165,90;150,95
m|170,78;185,75;180,60;165,62
s|175,50;195,55;190,38;170,38
m|150,32;170,38;165,20;150,18
b|205,148;245,150;245,140;205,128
m|212,112;240,118;262,102;255,85;240,80;225,92
m|270,55;290,62;290,42;272,38
m|168,-8;195,8;215,-5;210,-25;172,-30
s|310,92;350,100;350,72;312,66
o|328,48;345,55;352,40;335,30
m|170,-60;245,-52;300,-60;298,-88;170,-85
s|350,20;375,22;378,-12;348,-22
b|342,-28;395,-12;393,-25;345,-55
s|330,-5;348,0;348,-22;335,-28
m|398,-5;425,0;450,8;450,-15;400,-30
b|255,180;290,190;290,165;268,158
m|378,148;395,150;390,110;372,118
s|325,238;345,245;350,215;332,210
o|178,640;205,648;210,640;190,630
m|180,614;198,620;200,605;182,600
s|185,580;228,592;230,575;192,562
b|192,560;230,574;235,532;210,525
s|230,522;252,520;256,502;235,500
m|200,510;225,500;215,480;200,490
m|298,745;344,752;342,690;298,690;290,715
b|346,745;420,730;425,690;346,690
o|320,675;370,670;370,655;325,655
o|374,665;425,670;425,652;378,644
m|372,640;430,650;440,635;378,620
s|458,682;478,705;522,692;505,655
m|378,545;400,548;398,520;382,518
s|398,505;418,508;415,480;400,482
b|440,580;465,580;460,545;438,540
s|425,515;455,522;450,500;425,500
s|428,498;452,495;445,475;430,478
s|600,582;620,590;625,565;602,562
s|602,550;635,555;655,520;615,515
b|560,620;585,615;610,585;595,580
b|640,495;665,498;675,455;640,455
s|650,448;680,452;682,415;652,412
s|655,410;690,410;692,392;655,392
s|550,420;580,418;580,385;552,382
s|585,418;620,420;625,405;588,395
o|508,405;520,408;525,392;508,390
m|575,300;595,290;600,250;590,250;578,275
m|560,310;575,312;578,295;562,298
m|697,305;706,300;728,215;715,210;692,270
s|477,297;489,297;487,280;477,280
s|610,216;626,216;623,200;608,202
s|615,241;631,245;632,230;615,228
m|160,370;190,372;188,352;155,355
o|92,380;112,386;108,364;95,360
s|165,300;190,302;190,285;168,282'''.split('\n')]
for t_,p_ in GROEN: assert Polygon(p_).is_valid,(t_,p_)
print('groen: %d plekken, %.1f ha'%(len(GROEN),sum(Polygon(p_).area for t_,p_ in GROEN)/1e4))
# ---------- gebouwen naar een tekening: midden, lengte langs de straat en diepte; ze schuiven op de dichtstbijzijnde blokrand ----------
GEB=[('academie',(90,427),62,16),('pepergasthuis',(640,238),62,30),('pelstergasthuis',(362,66),66,16),('aduardergasthuis',(5,36),44,14),('westindisch',(19,-3),24,12),('justitie',(195,433),30,14)]
RND=[(q.exterior.coords[i],q.exterior.coords[i+1]) for q in list(oud.values())+[q for k,q,s_,b_ in blok] for i in range(len(q.exterior.coords)-1)]
gebouw=[]
for n_,m_,L_,d_ in GEB:
    a,b=min((r_ for r_ in RND if np.hypot(r_[1][0]-r_[0][0],r_[1][1]-r_[0][1])>L_*.8),key=lambda r_:LineString(r_).distance(Point(m_)));a,b=np.array(a),np.array(b);e_=(b-a)/np.hypot(*(b-a));LL=np.hypot(*(b-a));L_=min(L_,LL-.4);t_=np.clip((np.array(m_)-a)@e_,L_/2+.2,LL-L_/2-.2);p0,p1=a+e_*(t_-L_/2),a+e_*(t_+L_/2);n2=np.array([-e_[1],e_[0]])
    if not any(q.buffer(.1).contains(Point((p0+p1)/2+n2*3)) for q in list(oud.values())+[q for k,q,s_,b_ in blok]): n2=-n2
    if e_[0]*n2[1]-e_[1]*n2[0]<0: p0,p1=p1,p0   # eerste punt is links, van de straat gezien
    print('gebouw',n_,'%.0f m'%L_,p0.round(),p1.round());gebouw.append(dict(n=n_,a=R([p0])[0],b=R([p1])[0],d=d_,v=R([p0-n2*1.5,p1-n2*1.5,p1+n2*d_,p0+n2*d_])))
# Een latere lus mag de projectie van de eerder gebouwde wal niet veranderen.
if not np.allclose(T(WAL), wal, rtol=0, atol=1e-8):
    raise RuntimeError("De ijking van Haubois is tijdens het bouwen veranderd.")
uit=dict(gebouw=gebouw,groen=[dict(t=t_,p=R(p_)) for t_,p_ in GROEN],vol=VOL,wal=[R(verstek(wal,d)) for d in (0,5,8,13,17,24,BREED)],gracht=ring(gracht),water=delen(bw.simplify(.4)),buitenwater=delen(unary_union(list(water.values())).difference(gracht.buffer(-2)).simplify(.5)),
 blokken=[dict(id=k,p=ring(q),s=s,c=int(b),e=rand(q)) for k,q,s,b in blok],open=open_+[g_['v'] for g_ in gebouw],straten=[dict(oud=o,nu=nn,p=R(p),b=b) for o,nn,p,b in NIEUW],
 bruggen=[dict(n=q['n'],p=R([q['p']])[0],r=[round(q['r'][0],3),round(-q['r'][1],3)],b=q['b']) for q in brug],poorten=[dict(n=q['n'],p=R([q['p']])[0],r=[round(q['r'][0],3),round(-q['r'][1],3)]) for q in poorten],
 molens=R(molen),osse=ring(osse),nkerk=ring(nkerk),zkerk=ring(zkerk),vis=ring(vis),binnenA=R([(-176,149)])[0],akerkhof=ring(akerkhof),akerk=R([(33,127),(103,162)]))
schrijf(uit)
im=Image.open(KAART).convert('RGB').resize((3000,2608),Image.LANCZOS);im.save(HOOFD/'haubois.jpg',quality=78)
if '--plaat' in sys.argv:
    import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
    kl=dict(stad='#c98b6b',voor='#dcb88f',tuin='#9dbb7a',bleek='#cfe0a5',leer='#b8a07a',werf='#d8c8a0',open='#dfe6c8')
    fig,ax=plt.subplots(figsize=(18,17));ax.fill(*np.array(gracht.exterior.coords).T,color='#a9c8d8');ax.fill(*wal.T,color='#8fae72');ax.fill(*np.array(binnen.exterior.coords).T,color='#efe6d2')
    for q in getattr(bw,'geoms',[bw]): ax.fill(*np.array(q.exterior.coords).T,color='#7fb0cc')
    for k,q,s,b in blok: ax.fill(*np.array(q.exterior.coords).T,color=kl[s],ec='k',lw=.4);ax.text(*q.representative_point().coords[0],k[1:],fontsize=5)
    for k,q in oud.items(): ax.fill(*np.array(q.exterior.coords).T,color='#a05a48',ec='k',lw=.4)
    for q in (vis,osse,nkerk,zkerk): ax.plot(*np.array(q.exterior.coords).T,'g-',lw=1)
    for q in brug: ax.plot(*q['p'],'rs',ms=4);ax.text(*q['p'],q['n'],fontsize=5,color='r')
    for q in poorten: ax.plot(*q['p'],'m^',ms=8);ax.text(*q['p'],q['n'],fontsize=7,color='m')
    ax.plot(*molen.T,'kx');ax.set_aspect('equal');plt.tight_layout();plt.savefig('/tmp/stad.png',dpi=95)
