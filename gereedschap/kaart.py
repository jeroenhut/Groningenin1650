"""Maakt js/kaart.js en prent.jpg uit de oude prent.

De blokken (B) en straten zijn met de hand nagetrokken in pixels van bron/groeninga-blaeu.jpg.
P koppelt pixels aan adressen van rijksmonumenten (boogseconden boven 53 13' NB en 6 33' OL).
Draaien vanuit de hoofdmap: python gereedschap/kaart.py   (nodig: numpy scipy pillow matplotlib)
"""
import json
import numpy as np
from pathlib import Path as Map
from PIL import Image, ImageDraw
from scipy.interpolate import RBFInterpolator

HOOFD=Map(__file__).resolve().parent.parent
PRENT=HOOFD/'bron/groeninga-blaeu.jpg'
P=[('Martinitoren',1537,797,10,65),('Martinikerk',1560,762,10,68),('Goudkantoor',1515,986,7,59),('Stadhuis',1543,930,7,60),
('Herestr 1',1562,1022,4,60),('Gelkingestr 1',1592,930,5,64),('GrMarkt 36',1632,880,6,66),('GrMarkt 42-47',1582,955,4.5,62.5),
('Oosterstr 11',1690,888,5,69),('Poelestr 8',1662,838,6,69),('Poelestr 54',1752,735,7,80),('Boteringe17/RWeeshuis',1338,995,10.5,53.5),
('Boteringe 9',1395,1008,9,55),('Ebbinge39/Jacobijner',1360,822,13,60),('Prinsenhof',1530,600,15,70),('Mkerkhof 28-30',1465,705,13,66),
('Mkerkhof 31',1498,745,12,66),('Mkerkhof 14',1590,655,13,72),('Feithhuis',1602,768,9,70),('Provinciehuis',1600,700,11,71),('RWeeshuis 101',1372,900,11,56)]
P=[p if p[0]!='Poelestr 54' else ('Poelestr 54',1782,698,7,80) for p in P]
a=np.array([[p[1],p[2]] for p in P],float);g=np.array([[(p[4]-60)*18.53,(p[3]-7)*30.915] for p in P])
# ankers uit de gelijkvormige fit aan de randen, zodat de rand niet wegloopt
z=a[:,0]-1j*a[:,1];y=g[:,0]+1j*g[:,1];M=np.c_[z,np.ones(len(z))];c=np.linalg.lstsq(M,y,rcond=None)[0]
S=lambda q:np.c_[(c[0]*(q[:,0]-1j*q[:,1])+c[1]).real,(c[0]*(q[:,0]-1j*q[:,1])+c[1]).imag]
s0=a.mean(0);f=RBFInterpolator((a-s0),g-S(a),kernel='thin_plate_spline',smoothing=1e5)
def T(q):
    q=np.asarray(q,float).reshape(-1,2);d=np.linalg.norm(q-[1545,880],axis=1)
    w=1-np.clip((d-330)/350,0,1);w=w*w*(3-2*w)
    return S(q)+f(q-s0)*w[:,None]
O=T([[1545,880]])[0]
W=lambda q:[[round(float(x),2),round(float(-y),2)] for x,y in (T(q)-O)]   # x=oost, z=zuid
B={
'B1':([(1364,818),(1388,742),(1398,724),(1438,764),(1472,794),(1518,831),(1492,886),(1430,855)],'gggmgggg'),
'B2':([(1409,704),(1420,676),(1434,665),(1447,680),(1480,722),(1497,748),(1514,776),(1523,798),(1515,806),(1490,794),(1468,771),(1438,745)],'gggmgmlgggll'),
'B3':([(1296,702),(1325,640),(1345,648),(1407,664),(1394,703),(1376,740),(1355,819),(1340,812),(1318,801),(1290,787),(1230,768),(1230,712)],'mgggmmmxggxm'),
'B4':([(1290,560),(1328,626),(1388,646),(1424,653),(1435,646),(1464,606),(1470,560)],'ggggmmx'),
'B5':([(1476,604),(1527,608),(1558,625),(1573,633),(1586,664),(1614,634),(1590,612),(1560,590),(1500,575),(1476,580)],'llggggxxxx'),
'B6':([(1597,600),(1637,633),(1664,602),(1640,580)],'lgxx'),
'B7':([(1619,640),(1639,652),(1629,682),(1601,722),(1591,706),(1589,668)],'gggggg'),
'B8':([(1648,652),(1669,666),(1667,684),(1654,712),(1634,744),(1606,738),(1608,727),(1634,692)],'glllggll'),
'B9':([(1683,690),(1744,716),(1751,724),(1735,756),(1685,821),(1677,818),(1643,859),(1600,843),(1568,830),(1568,814),(1592,780),(1598,760),(1636,756),(1655,731),(1673,705)],'mgggmgggmmggggg'),
'B11':([(1645,640),(1688,667),(1720,690),(1755,714),(1764,704),(1800,672),(1764,645),(1668,600),(1655,612)],'glgmxmmgg'),
'B12':([(1777,738),(1759,768),(1800,787),(1850,800),(1850,740),(1800,728)],'gggxxg'),
'B13':([(1671,849),(1692,826),(1726,796),(1746,782),(1783,803),(1850,826),(1850,935),(1790,911),(1730,885)],'gggggxggg'),
'B14':([(1600,902),(1655,864),(1672,875),(1735,905),(1770,923),(1762,982),(1755,985),(1720,960),(1600,917)],'ggggggggg'),
'B15':([(1784,931),(1773,956),(1774,988),(1850,1016),(1850,958)],'gggxg'),
'B16':([(1594,928),(1640,947),(1714,983),(1698,1018),(1684,1054),(1620,1030),(1573,1007),(1577,970)],'gggggggg'),
'B16b':([(1550,980),(1566,984),(1563,1004),(1548,998)],'gggg'),
'B17':([(1727,987),(1744,994),(1850,1042),(1850,1115),(1790,1093),(1698,1056),(1710,1020)],'ggxgggg'),
'B18':([(1541,1018),(1558,1018),(1612,1044),(1692,1079),(1800,1125),(1800,1180),(1650,1124),(1562,1086),(1561,1052),(1539,1041)],'ggggxggggg'),
'B19':([(1561,1100),(1645,1138),(1645,1200),(1558,1200)],'gxxg'),
'B21':([(1470,1003),(1532,1009),(1517,1031),(1467,1016)],'gggg'),
'B22':([(1429,1032),(1517,1057),(1513,1130),(1500,1190),(1440,1190),(1436,1106),(1415,1100),(1421,1065)],'gggxxggg'),
'B23':([(1380,1021),(1415,1024),(1409,1050),(1396,1110),(1387,1190),(1356,1190),(1366,1085),(1372,1060)],'ggggxggg'),
'B24':([(1320,1012),(1369,1023),(1359,1068),(1315,1052)],'gggg'),
'B25':([(1313,1065),(1353,1080),(1341,1190),(1290,1190),(1303,1085)],'ggxgg'),
'B26':([(1230,986),(1311,1008),(1306,1056),(1230,1036)],'gggx'),
'B27':([(1230,790),(1290,809),(1388,856),(1354,905),(1342,950),(1333,993),(1290,980),(1230,962)],'gggggggx'),
'B28':([(1364,922),(1382,936),(1376,965),(1367,1003),(1343,997),(1352,950)],'gggggg'),
'B29':([(1404,868),(1478,893),(1475,906),(1455,945),(1417,1010),(1378,1004),(1386,965),(1394,935),(1374,914),(1388,885)],'gggggggggg'),
'B30':([(1230,690),(1280,695),(1312,628),(1272,560),(1230,560)],'gggxx')}
straten=[
('Brede Merckt','Grote Markt',[(1657,862),(1600,875),(1540,870),(1500,905),(1490,950),(1465,985),(1445,1018)]),
('Ebbinge straet','Oude Ebbingestraat',[(1500,905),(1477,886),(1395,853),(1358,832),(1290,798),(1240,781)]),
('Iacobiner straet','Jacobijnerstraat',[(1360,834),(1383,741),(1401,706),(1413,665)]),
('','',[(1318,633),(1395,656),(1413,663),(1440,658)]),
('S. Wolburgs kerchof','Martinikerkhof',[(1440,658),(1462,665),(1500,700),(1520,740),(1528,778),(1528,812),(1533,832),(1540,870)]),
('S. Wolburgs kerchof','Martinikerkhof',[(1462,665),(1500,625),(1550,640),(1577,680),(1596,735),(1600,750)]),
('Cravel straet','Kreupelstraat',[(1403,712),(1438,753),(1471,783),(1490,801),(1516,817),(1528,823)]),
('','',[(1600,750),(1604,728),(1619,703),(1637,672),(1643,644)]),
('','',[(1600,749),(1622,749),(1641,748),(1660,720),(1673,694),(1679,680)]),
('','bij de Sint Jansstraat',[(1639,639),(1647,646),(1672,664),(1683,676),(1748,717),(1764,727)]),
('Poel straet','Poelestraat',[(1764,727),(1747,758),(1700,812),(1657,862)]),
('Poel poort','oude stadspoort',[(1764,727),(1790,700)]),
('','Peperstraat',[(1745,772),(1790,795),(1845,813)]),
('Ooster straet','Oosterstraat',[(1657,862),(1700,880),(1779,918),(1842,942)]),
('','',[(1777,922),(1767,985)]),
('Gelkinge straet','Gelkingestraat',[(1590,905),(1598,922),(1660,945),(1722,975),(1767,990),(1845,1028)]),
('','',[(1720,980),(1705,1018),(1691,1062)]),
('Heer straet','Herestraat',[(1536,1012),(1565,1013),(1616,1037),(1691,1066),(1795,1109)]),
('Kleene Koude gat','Koude Gat',[(1590,905),(1572,960),(1570,980),(1568,1010)]),
('Vis Merckt','Vismarkt',[(1536,1012),(1530,1045),(1537,1100),(1535,1170)]),
('Suup straet','',[(1480,994),(1540,1003)]),
('Botteringe straet','Oude Boteringestraat',[(1445,1018),(1375,1013),(1340,1002),(1290,990),(1240,975)]),
('Gulden straet','Guldenstraat',[(1425,1018),(1418,1060),(1405,1105),(1398,1175)]),
('','',[(1445,1020),(1525,1043)]),
('Kleen Popken straet','Rode Weeshuisstraat',[(1373,1008),(1380,970),(1388,937),(1366,914),(1395,862)]),
('','',[(1338,1000),(1347,950),(1359,913)]),
('','',[(1375,1017),(1366,1064),(1360,1080),(1349,1175)]),
('','',[(1315,1012),(1311,1060),(1360,1078)]),
('','',[(1540,870),(1575,900),(1590,905)])]
from matplotlib.path import Path
bad=0
polys={k:Path(v[0]) for k,v in B.items()}
for s in straten:
    for i in range(len(s[2])-1):
        p,q=map(np.array,(s[2][i],s[2][i+1]))
        for t in np.linspace(0,1,12):
            pt=p+(q-p)*t
            for k,h in polys.items():
                if h.contains_point(pt): bad+=1;print('pad door blok',s[0] or s[1],pt.round(),k);break
pts=dict(toren=(1541,797),kerk0=(1549,784),kerk1=(1588,712),jac0=(1329,803),jac1=(1346,694),raad=(1543,928),raadhoek=(1569,926),goud0=(1489,981),goud1=(1541,990),wacht=(1549,826),poort=(1777,713),poortr=(1790,700),put=(1548,842),kaak=(1448,994),viskraan=(1522,1092),gracht0=(1700,560),gracht1=(1850,650))
out=dict(blokken=[dict(id=k,p=W(v[0]),e=v[1]) for k,v in B.items()],
 straten=[dict(oud=s[0],nu=s[1],p=W(s[2])) for s in straten if s[2]],
 pt={k:W([v])[0] for k,v in pts.items()},
 kerkhof=W([(1449,666),(1470,614),(1528,618),(1556,634),(1568,642),(1582,670),(1587,708),(1590,728),(1575,712),(1556,745),(1528,776),(1518,772),(1500,743),(1483,718)]),
 rand=W([(1244,574),(1836,574),(1836,1176),(1244,1176)]))
# kaartmatje: raster over de hele prent
nx,ny=33,27;X,Y=np.meshgrid(np.linspace(40,2536,nx),np.linspace(40,2015,ny));q=np.c_[X.ravel(),Y.ravel()]
out['mat']=dict(nx=nx,ny=ny,p=[c for r in W(q) for c in r],uv=[round(float(c),4) for r in np.c_[q[:,0]/2576,1-q[:,1]/2055] for c in r])
# minikaart: affien van wereld naar prentpixel in het centrum
Q=np.array([(x,y) for x in range(1250,1840,60) for y in range(580,1180,60)],float);ww=np.array(W(Q))
kw=lambda P:np.c_[np.ones(len(P)),P,P[:,0]**2,P[:,0]*P[:,1],P[:,1]**2,P[:,0]**3,P[:,0]**2*P[:,1],P[:,0]*P[:,1]**2,P[:,1]**3]
m1=ww/400;m2=(Q-[1545,880])/300
A1=np.linalg.lstsq(kw(m1),Q,rcond=None)[0];A2=np.linalg.lstsq(kw(m2),ww,rcond=None)[0]
out['naarprent']=[[round(float(x),3) for x in r] for r in A1];out['naarwereld']=[[round(float(x),3) for x in r] for r in A2]
print('minikaartfout px',np.abs(kw(m1)@A1-Q).max().round(1),'m',np.abs(kw(m2)@A2-ww).max().round(1),'fouten',bad)
open(HOOFD/'js/kaart.js','w',encoding='utf-8').write('// Straatpatroon rond de Grote Markt, nagetrokken van de prent en geijkt aan monumentadressen.\n// Meters vanaf het midden van de markt: x = oost, z = zuid. Randen: g topgevels, l lange gevel, m tuinmuur, x open.\nexport const KAART = '+json.dumps(out,separators=(',',':')).replace('{"id"','\n{"id"').replace('{"oud"','\n{"oud"')+';\n')
im=Image.open(PRENT).convert('RGB');im.resize((2048,1634),Image.LANCZOS).save(HOOFD/'prent.jpg',quality=80)
x0,y0=1230,560;c=im.crop((x0,y0,1850,1200)).resize((1240,1280));d=ImageDraw.Draw(c,'RGBA');col=dict(g=(0,60,255),l=(0,160,0),m=(120,90,0),x=(180,180,180))
for k,(p,e) in B.items():
    for i in range(len(p)):
        u=p[i];v=p[(i+1)%len(p)];d.line([((u[0]-x0)*2,(u[1]-y0)*2),((v[0]-x0)*2,(v[1]-y0)*2)],fill=col[e[i]],width=3)
for s in straten: d.line([((x-x0)*2,(y-y0)*2) for x,y in s[2]],fill=(255,0,200),width=2) if s[2] else 0
c.save(HOOFD/'gereedschap/controleplaat.png')
r=np.array(out['rand']);print('afmeting',np.ptp(r[:,0]),np.ptp(r[:,1]),{k:v for k,v in out['pt'].items() if k in('toren','kerk0','kerk1','raad','goud0')})
