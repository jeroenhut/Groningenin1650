"""Maakt js/kaart.js en prent.jpg.

Uitgangspunt is het Groningen van nu: gevellijnen uit de BAG en straatassen uit het Nationaal Wegenbestand
(beide PDOK). De prent van rond 1650 bepaalt alleen waar de stad toen anders was, zoals de noordkant van de markt.
Alle maten zijn meters ten opzichte van RD 233450,581600 (oost, noord).
Draaien vanuit de hoofdmap: python gereedschap/kaart.py   (nodig: numpy scipy pillow matplotlib shapely)
Controleplaat: gereedschap/controleplaat.png (bruin = panden van nu, blauw = blokken in de app, rood = straten).
"""
import json
import numpy as np
from pathlib import Path
from PIL import Image
from scipy.interpolate import RBFInterpolator
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union

HOOFD=Path(__file__).resolve().parent.parent
O=np.array([395.,385.])                      # midden van de Grote Markt = nulpunt van de app
PRENT=HOOFD/'bron/groeninga-blaeu.jpg'
W=lambda q:[[round(float(x-O[0]),2),round(float(O[1]-y),2)] for x,y in np.asarray(q,float).reshape(-1,2)]  # x=oost, z=zuid

# ---------- blokken: hoekpunten en per rand g topgevels, l lange gevel, m tuinmuur, x open; hoofdletters zijn rijen uit js/reeksen.js ----------
B={
'B1':([(332,562),(387,581),(394,543),(398,474),(404,448.5),(365,431),(351,467),(346,512)],'ggggKggg'),
'B2':([(404,586),(425,593),(448,588),(443,545),(438,501),(430,488),(421,472),(426,456),(413,451.5),(409,490),(406,557)],'gggggmxgggg'),
'B3':([(272,688),(411,672),(408,648),(393,599),(378,586),(325,566),(317,584),(309,600),(296,627)],'ggggmmxgg'),
'B4':([(427,621),(457,598),(470,604.5),(483,611),(499,626),(499,650),(440,700),(430,690),(425,658)],'PmQHmxxgg'),
'B5':([(508,630),(503,620),(531,580),(540,566),(549,570),(528,603),(517,621)],'mlggggg'),
'B6':([(518,635),(533,610),(549,584),(577,541),(601,502),(652,526),(600,612),(566,666),(547,685),(530,660)],'gggggmmmxx'),
'B7':([(539,551),(535,485),(549,482),(594,494),(556,561)],'lgggg'),
'B8':([(525,464),(536,430),(606,457),(597,482),(539,469)],'ggggg'),
'B9':([(444,422),(477,357.6),(496,356),(540,352),(582,358),(631,370),(608,451),(532,424),(521,452),(477,437),(449.6,424)],'Ogggggggmmg'),
'B11':([(609,487),(625,433),(641,368),(660,368),(711,382),(694,430),(664,509)],'lggxxmm'),
'B12':([(599,340),(615,301),(624,281),(651,207),(692,219),(658,280),(638,346)],'gggxmmg'),
'B13':([(495,344),(512,307),(534,268),(586,168),(645,196),(626,250),(605,302),(586,349),(528,345)],'ggggggggg'),
'B14':([(418,341),(429,306),(450,255),(471,206),(497,219),(530,244),(501,303),(484,344),(448,346)],'ggggggggg'),
'B15':([(481,196),(504,205),(540,231),(571,159),(512,120),(497,162)],'gggggg'),
'B16':([(341,300),(368,250),(394,198),(452,223),(430,275),(411,338)],'gggggg'),
'B16b':([(349,311.6),(340,306.5),(333.4,318.5),(342.6,323.6)],'gggg'),
'B20':([(313.3,346.4),(322.2,350.6),(337.1,328.5),(328.4,323.9)],'mlgl'),
'B31':([(645,354),(660,293),(690,290),(690,361)],'gxxm'),
'B17':([(397,192),(446,84),(504,114),(485,162),(457,217)],'gxggg'),
'B18':([(287,243),(317,181),(378,56),(434,82),(364,233),(327,306),(309,297),(325,276),(308,261)],'ggxgggggg'),
'B19':([(224,201),(237,176),(297,203),(279,237),(247,215)],'gmggg'),
'B19b':([(241,168),(275,102),(341,102),(298,196)],'xxgm'),
'B21':([(268,353),(302,307),(320,318),(289,367)],'gggg'),
'B22':([(113,285),(142,216),(186,236),(241,266),(288,292),(258,348),(236,371),(176,338),(188,315)],'xgggggggg'),
'B22c':([(117,323),(102,318),(110,297),(179,317),(170,336)],'gxggg'),
'B23':([(128,361),(138,338),(166,345),(232,378),(213,402),(137,366)],'gggggg'),
'B24':([(132,433),(153,382),(208,410),(181,456),(155,444)],'ggggg'),
'B25':([(67,404),(85,335),(93,326),(133,337),(118,364),(141,375),(122,428)],'xxggggg'),
'B26':([(104,452),(135,459),(173,465),(106,590),(60,500),(66,430)],'gggxxx'),
'B27':([(139,551),(163,507),(197,455),(238,474),(279,492),(322,509),(306,568),(283,618),(243,600),(180,570)],'gggggggggg'),
'B28':([(224,411),(240,387),(287,407),(352,433),(349,440),(333,470),(323,496),(284,480),(271,475),(269,454),(247.5,433)],'ggNggggmmmg'),
'B28w':([(204,445),(216,421),(220,415),(243,438),(264,457),(265.5,474.5),(230,459)],'ggmmmgg')}

# ---------- straten: naam op de prent, naam nu, as ----------
STRATEN=[
('Brede Merckt','Grote Markt',[(492,351),(484,352),(447,372),(412,392),(384,412),(345,414),(292,396),(244,380)]),
('Ebbinge straet','Oude Ebbingestraat',[(384,412),(358.5,432),(349.5,452),(341,472),(331,506),(318,560),(289,622)]),
('Iacobiner straet','Jacobijnerstraat',[(318,560),(354,573.5),(384,585.5),(398,592)]),
('Cravel straet','Kreupelstraat',[(412,392),(409.5,440),(408.5,450),(404,476),(403,487),(400,520),(399,550),(396,588),(398,592)]),
('S. Wolburgs kerchof','Martinikerkhof',[(447,508),(452,550),(454,592)]),
('S. Martens kerck','Martinikerkhof',[(412,392),(432,424),(445,431),(457,441),(481,452),(506,465),(519,468)]),
('S. Wolburgs kerchof','Martinikerkhof',[(519,468),(526,480),(530,520),(532,556),(523,580),(500,611),(475,597),(454,592),(434,602),(398,592)]),
('Sint Walburgstraat','',[(398,592),(410,626),(418,675)]),
('Rodeweeshuisstraat','',[(331,506),(283,486.5),(236,467),(200,449.5),(192,448)]),
('Botteringe straet','Oude Boteringestraat',[(244,380),(210,416),(192,448),(171,482),(152,515)]),
('Poel straet','Poelestraat',[(492,351),(525,348.7),(551,349),(587,353.7),(636,357)]),
('Ooster straet','Oosterstraat',[(492,351),(498,325),(525,269),(541,235),(580,164)]),
('Gelkinge straet','Gelkingestraat',[(412,392),(408,356),(414.5,338),(420,322),(443,258),(461,224),(471,200),(491,163),(507,116)]),
('Heer straet','Herestraat',[(332,314),(345,283),(389,192),(439,86)]),
('Kleene Koude gat','Koude Gat',[(408,356),(374,336),(352,333),(340,326),(331,321.3),(324,321.5)]),
('Suup straet','Waagstraat',[(292,396),(296,364),(324,321.5),(332,314)]),
('Vis Merckt','Vismarkt',[(332,314),(298.5,293.5),(291,266),(262,248),(215,222),(180,206)]),
('Gulden straet','Guldenstraat',[(244,380),(264,350),(295,300),(298.5,293.5)]),
('Swaan straet','Zwanestraat',[(244,380),(200,357),(170,341),(125,331)]),
('Pelsers straet','Pelsterstraat',[(291,266),(283,242),(289,232),(301,205),(307,190),(330.5,140),(348,108)]),
('Popken straet','Popkenstraat',[(612,454),(571,439.5),(535,427),(530,441),(521.5,460),(519,468)]),
('S. Iohannis straet','Sint Jansstraat',[(519,468),(548,475.7),(601,489)]),
('Peper straet','Peperstraat',[(587,353.7),(611,300),(626,265),(646,203)]),
('Poel poort','oude stadspoort',[(636,357),(662,361)]),
('Achter de Muur','',[(636,357),(612,454),(601,489)]),
('Steeg','',[(268,480),(267.5,474),(266.5,455.5),(245.3,435.5),(222,413),(213,411)]),
('Achter de Muur','',[(636,357),(642,349),(651.5,313),(657.6,291)]),
('Singelstraat','',[(601,489),(572,541),(551,574),(532,604),(512,634)]),
('Snor','',[(532,556),(545,560),(553,568)]),
('Poststraat','',[(210,416),(211,406),(180,390.5),(146,373.5),(134.5,411),(127,440)]),
('Broerstraat','',[(192,448),(187,459),(155,453),(127,440)]),
('Hoogstraat','',[(461,224),(389,192)]),
('Donkersgang','',[(471,200),(500,212),(541,235)])]

r=np.array([23.1,9.6])   # raadhuis: voorgevel evenwijdig aan de Gelkingestraat, naar het westen
PT=dict(toren=(434,465.2),kerk0=(447,470.5),kerk1=(504.5,493.9),jac0=(313,593),jac1=(380.5,628),raad=(357,369),raadhoek=(357+r[0],369-r[1]),raadNO=(365.4,385.7),raadNW=(337.8,376),
 goudNO=(310.8,367.6),goudZO=(337.1,328.5),wachtNW=(425.4,448.5),wachtZW=(430.7,434.6),prins=(463.5,601.2),prinsZ=(476.5,607.7),kapel=(456,629),poort=(651,360),poortr=(671,363),put=(380,394.6),put2=(328,372),kaak=(271,380))
KERKHOF=[(453,588),(478,599),(500,608),(526,576),(532,555),(530,520),(523,488),(500,510),(470,498),(447,497),(449,545)]
VRIJ={'B4':[[(441.9,627.8),(465.1,639.4),(470.1,630.2),(446.9,618.6)],[(474,632),(481,634.6),(472,660),(465,657.4)]]}   # kapel en lange vleugel van het Prinsenhof
RAND=[(95,110),(690,110),(690,685),(95,685)]

# ---------- prent op het straatnet: pixel in bron/groeninga-blaeu.jpg -> plek nu ----------
C=np.array([(1428,1017,242,378),(1340,1002,194,445),(1375,1013,217,408),(1480,888,357,427),(1395,853,332,506),(1358,832,317,559),(1405,690,398,590),(1318,633,423,677),(1440,658,450,592),(1528,822,416,444),(1657,862,492,349),(1745,768,587,354),(1764,727,636,357),(1679,680,612,455),(1641,640,601,489),(1600,750,519,468),(1589,668,533,553),(1595,912,410,359),(1777,918,541,235),(1767,988,474,198),(1720,978,461,224),(1691,1066,389,192),(1545,1010,329,314),(1561,1094,285,243),(1525,1043,296,291),(1541,797,434,465),(1588,712,504,494),(1543,930,351,370),(1360,1078,150,373),(1398,1110,170,342),(1250,763,263,692),(1185,732,232,758),(1860,950,582,161),(1795,1109,435,97),
 (1476,1392,55,133),(478,825,-37,808),(2085,1285,500,-120),(2163,430,992,267),(598,562,99,958)],float)
a,g=C[:,:2],C[:,2:]
z=a[:,0]-1j*a[:,1];y=g[:,0]+1j*g[:,1];s=np.linalg.lstsq(np.c_[z,np.ones(len(z))],y,rcond=None)[0]
S=lambda q:np.c_[(s[0]*(q[:,0]-1j*q[:,1])+s[1]).real,(s[0]*(q[:,0]-1j*q[:,1])+s[1]).imag]
f=RBFInterpolator(a,g-S(a),kernel='linear',smoothing=8)
T=lambda q:S(np.asarray(q,float))+f(np.asarray(q,float))

# ---------- controle ----------
polys={k:Polygon(v[0]) for k,v in B.items()};fout=0
for k,(p,e) in B.items():
    assert len(p)==len(e),(k,len(p),len(e)); assert polys[k].is_valid,k
ks=list(polys)
for i,k in enumerate(ks):
    for m in ks[i+1:]:
        d=polys[k].distance(polys[m])
        if d<3: fout+=1;print('blokken te dicht op elkaar',k,m,round(d,1))
for o,n,p in STRATEN:
    for k,h in polys.items():
        d=LineString(p).distance(h)
        if d<1.3: fout+=1;print('straat raakt blok',o,k,round(d,1))
nu={}
for l in open(HOOFD/'bron/pdok-blokken.txt',encoding='utf-8'):
    if l[0]!='#': k,*p=l.split();nu[k]=Polygon([tuple(map(float,q.split(','))) for q in p]).buffer(0)
randen=unary_union([q.boundary for q in nu.values()]);D=[]
for k,(p,e) in B.items():
    for i in range(len(p)):
        if e[i] in 'xO':continue
        l=LineString([p[i],p[(i+1)%len(p)]]);D+=[randen.distance(l.interpolate(t,normalized=True)) for t in np.linspace(.1,.9,9)]
D=np.array(D);print('afstand gevellijn in app tot gevellijn nu: mediaan %.1f m, 90%% binnen %.1f m'%(np.median(D),np.percentile(D,90)))

# ---------- wegschrijven ----------
out=dict(blokken=[dict(id=k,p=W(v[0]),e=v[1],vrij=[W(q) for q in VRIJ.get(k,[])]) for k,v in B.items()],straten=[dict(oud=o,nu=n,p=W(p)) for o,n,p in STRATEN],
 pt={k:W([v])[0] for k,v in PT.items()},kerkhof=W(KERKHOF),rand=W(RAND))
nx,ny=49,39;X,Y=np.meshgrid(np.linspace(40,2536,nx),np.linspace(40,2015,ny));q=np.c_[X.ravel(),Y.ravel()]
out['mat']=dict(nx=nx,ny=ny,p=[c for r in W(T(q)) for c in r],uv=[round(float(c),4) for r in np.c_[q[:,0]/2576,1-q[:,1]/2055] for c in r])
Q=np.array([(x,y) for x in range(1250,1880,45) for y in range(580,1180,45)],float);ww=np.array(W(T(Q)));bin=np.abs(ww).max(1)<330;Q=Q[bin];ww=ww[bin]
kw=lambda P:np.c_[np.ones(len(P)),P,P[:,0]**2,P[:,0]*P[:,1],P[:,1]**2,P[:,0]**3,P[:,0]**2*P[:,1],P[:,0]*P[:,1]**2,P[:,1]**3]
m1=ww/400;m2=(Q-[1545,880])/300;A1=np.linalg.lstsq(kw(m1),Q,rcond=None)[0];A2=np.linalg.lstsq(kw(m2),ww,rcond=None)[0]
out['naarprent']=[[round(float(x),3) for x in r] for r in A1];out['naarwereld']=[[round(float(x),3) for x in r] for r in A2]
e1=np.abs(kw(m1)@A1-Q).max(1);print('minikaart: gemiddeld %.0f, hoogstens %.0f pixels ernaast; fouten: %d'%(e1.mean(),e1.max(),fout))
open(HOOFD/'js/kaart.js','w',encoding='utf-8').write('// Gemaakt door gereedschap/kaart.py. Gevellijnen en straten van nu (PDOK), aangepast waar de prent van 1650 afwijkt.\n// Meters vanaf het midden van de markt: x = oost, z = zuid. Randen: g topgevels, l lange gevel, m tuinmuur, x open.\nexport const KAART = '+json.dumps(out,separators=(',',':')).replace('{"id"','\n{"id"').replace('{"oud"','\n{"oud"')+';\n')
Image.open(PRENT).convert('RGB').resize((2048,1634),Image.LANCZOS).save(HOOFD/'prent.jpg',quality=80)

import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,ax=plt.subplots(figsize=(13,13))
for q in nu.values():
    for h in getattr(q,'geoms',[q]): ax.fill(*h.exterior.xy,color='#d9b38c')
for k,h in polys.items(): ax.plot(*h.exterior.xy,'b-',lw=1.3);ax.text(*h.representative_point().coords[0],k,color='b',fontsize=8)
for o,n,p in STRATEN: ax.plot(*np.array(p).T,'r-',lw=.9)
for k,p in PT.items(): ax.plot(*p,'g^');ax.text(*p,k,color='g',fontsize=7)
ax.plot(*np.array(KERKHOF+KERKHOF[:1]).T,'g--',lw=.8);ax.set_xlim(90,700);ax.set_ylim(90,700);ax.set_aspect('equal');ax.grid(alpha=.3);plt.tight_layout();plt.savefig(HOOFD/'gereedschap/controleplaat.png',dpi=80)
