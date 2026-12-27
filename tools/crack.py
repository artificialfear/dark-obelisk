# crack map: R birth of nearest crack line, G distance to it, B crumble order
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt, zoom
from scipy.spatial import cKDTree
r=np.random.default_rng(11);N=1024;birth=np.full((N,N),9.);
def walk(x,y,a,t,life,depth):
    a0=a
    n=0
    while n<life and 0<=x<N and 0<=y<N:
        i,j=int(y),int(x);birth[i,j]=min(birth[i,j],t);a+=r.normal(0,.03)+.004*(a0-a)*0
        if r.random()<.055:a=a0+r.normal(0,.55)
        x+=np.cos(a);y+=np.sin(a);t+=1/760;n+=1
        if depth<2 and r.random()<.0058:walk(x,y,a+r.choice([-1,1])*r.uniform(.5,1.2),t+.03,life*r.uniform(.25,.6),depth+1)
for k in range(7):walk(N/2+r.normal(0,8),N/2+r.normal(0,8),k*2*np.pi/7+r.normal(0,.25),.02+.05*r.random(),r.uniform(420,720),0)
for k in range(2): # rings between the spokes
    R=95+120*k;a=r.uniform(0,6);
    for s in range(4):
        x=N/2+R*np.cos(a);y=N/2+R*np.sin(a);walk(x,y,a+np.pi/2,.25+.18*k+.05*s,R*.8,2);a+=1.57+r.normal(0,.15)
d,(iy,ix)=edt(birth>1.5,return_indices=True);b=birth[iy,ix]
pts=r.random((420,2))*N;yy,xx=np.mgrid[0:N,0:N];_,c=cKDTree(pts).query(np.stack([yy.ravel(),xx.ravel()],1));o=np.hypot(pts[:,0]-N/2,pts[:,1]-N/2)/(N*.72)*.75+r.random(420)*.25
im=np.dstack([np.clip(b,0,1)*255,np.clip(d/24,0,1)*255,np.clip(o[c].reshape(N,N),0,1)*255]).astype('u1')
Image.fromarray(im).save('art/crack.png',optimize=True)
