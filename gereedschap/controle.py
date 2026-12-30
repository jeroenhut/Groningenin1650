"""Trekt de prent recht op de huidige kaart en legt de blokken (blauw) en verdwenen gebouwen (paars) uit de app erover.

Zo zie je of iets dat nu niet meer bestaat op de goede plek staat. De tekenaar tekende gebouwen schuin van boven:
kijk naar de voet van een muur, niet naar het dak.
Gebruik, met grenzen in meters (oost, noord, zie kaart.py): python gereedschap/controle.py 255 290 460 500 uit.png
Nodig: ook opencv-python.
"""
import sys
from pathlib import Path
src=(Path(__file__).resolve().parent/'kaart.py').read_text(encoding='utf-8').split('# ---------- controle')[0]
exec(src)
import cv2
im=cv2.imread(str(PRENT))
# omgekeerde afbeelding: RD -> pixel
I=RBFInterpolator(g,a-np.c_[np.ones(len(g)),g]@np.linalg.lstsq(np.c_[np.ones(len(g)),g],a,rcond=None)[0],kernel='linear',smoothing=8)
Li=np.linalg.lstsq(np.c_[np.ones(len(g)),g],a,rcond=None)[0]
Ti=lambda q:np.c_[np.ones(len(q)),q]@Li+I(q)
def recht(x0,y0,x1,y1,s,naam):
    teken=True
    w,h=int((x1-x0)*s),int((y1-y0)*s);X,Y=np.meshgrid(np.linspace(x0,x1,w//8+1),np.linspace(y1,y0,h//8+1));p=Ti(np.c_[X.ravel(),Y.ravel()]).reshape(*X.shape,2).astype(np.float32)
    m=cv2.resize(p,(w,h));o=cv2.remap(im,m[...,0],m[...,1],cv2.INTER_CUBIC)
    P=lambda q:np.int32([[(x-x0)*s,(y1-y)*s] for x,y in q])
    if teken:
        for k,(q,e) in B.items(): cv2.polylines(o,[P(q)],True,(255,60,0),2)
        def kad(c,d,u0,u1,v0,v1): cv2.polylines(o,[P([(c[0]+d[0]*u+d[1]*v,c[1]+d[1]*u-d[0]*v) for u,v in((u0,v0),(u1,v0),(u1,v1),(u0,v1))])],True,(200,0,200),2)
        def as_(p,q): d=np.array(PT[q],float)-PT[p];return d/np.hypot(*d)
        d=as_('kerk0','kerk1');kad(PT['toren'],d,-8,8,-8,8);kad(PT['toren'],d,8,88,-12.3,12.3)
        kad(PT['jac0'],as_('jac0','jac1'),0,76,-8,8)
        kad(PT['raadNO'],as_('raadNO','raadNW'),0,29.3,-29.5,0)
        kad(PT['goudNO'],np.array([-.905,-.426]),0,9.8,-20.2,0);kad(PT['wachtNW'],as_('wachtNW','wachtZW'),0,14.9,-9.8,0);kad(PT['poort'],as_('poort','poortr'),-3.4,3.4,-3.6,3.6)
        for k in('put','kaak'): cv2.circle(o,tuple(int(v) for v in P([PT[k]])[0]),6,(200,0,200),2)
        for x in range(int(x0//20*20+20),int(x1),20): cv2.putText(o,str(x),(int((x-x0)*s),12),0,.4,(0,0,0),1);cv2.line(o,(int((x-x0)*s),0),(int((x-x0)*s),h),(170,170,170),1)
        for y in range(int(y0//20*20+20),int(y1),20): cv2.putText(o,str(y),(2,int((y1-y)*s)),0,.4,(0,0,0),1);cv2.line(o,(0,int((y1-y)*s)),(w,int((y1-y)*s)),(170,170,170),1)
    cv2.imwrite(naam,o)
if __name__=='__main__':
    recht(*map(float,sys.argv[1:5]),5,sys.argv[5])
