# turns baked passes into the files the game loads
import numpy as np
from PIL import Image
B='/tmp/bake/';A='art/'
def rd(f):
    b=open(B+f,'rb').read();w,h,c=np.frombuffer(b[:12],'<i4');a=np.frombuffer(b[12:],'u1').reshape(h,w,c);return a[...,0] if c==1 else a
def bleed(c): # carry edge colour outward so filtering never picks up black
    from scipy.ndimage import distance_transform_edt as edt
    i=edt(c[...,3]<200,return_distances=False,return_indices=True);o=c.copy();o[...,:3]=c[i[0],i[1],:3];return o
def sv(a,n,q):Image.fromarray(a).save(A+n+'.webp',quality=q,method=6,exact=True) if a.shape[2]==4 else Image.fromarray(a).save(A+n+'.webp',quality=q,method=6)
for i in range(3):
    sv(rd(f'wall{i}.c')[...,:3],f'wall{i}',82);n=rd(f'wall{i}.n').copy();n[...,2]=rd(f'wall{i}.z');sv(n,f'wall{i}n',84)
for n in ('warden','gaoler','pick','boundd','boundk'):sv(bleed(rd(n+'.c')),n,86);sv(rd(n+'.n'),n+'n',88)
sv(bleed(np.vstack([np.hstack([rd(f'{k}{i}.c') for i in range(8)]) for k in ('dg','kn')])),'thralls',86)
sv(np.vstack([np.hstack([rd(f'{k}{i}.n') for i in range(8)]) for k in ('dg','kn')]),'thrallsn',88)
def lit(n):
    C=rd(n+'.c').astype('f4')/255;N=rd(n+'.n').astype('f4')/255;h,w=C.shape[:2];y,x=np.mgrid[0:h,0:w]/(w/2)-1;nx,ny=N[...,0]*2-1,N[...,1]*2-1;nz=np.sqrt(np.clip(1-nx**2-ny**2,0,1))
    L=np.dstack([-.55-x,.75+y,np.full((h,w),.75)]);d=np.sqrt((L**2).sum(-1));L/=d[...,None];D=np.clip(nx*L[...,0]+ny*L[...,1]+nz*L[...,2],0,1)/(.35+.55*d*d);H=L+[0,0,1];H/=np.sqrt((H**2).sum(-1))[...,None];s=np.clip(nx*H[...,0]+ny*H[...,1]+nz*H[...,2],0,1)**22
    rim=np.clip(nx*.7-ny*.5,0,1)**2;o=C[...,:3]*(D[...,None]*[2.1,1.6,1.12]+np.array([.05,.055,.07])+rim[...,None]*[.10,.13,.22])+(s*D)[...,None]*[.16,.13,.09]+N[...,2:3]*C[...,:3]*1.3;o=(1-np.exp(-o*1.9))**(1/1.75)
    return np.dstack([o*255,C[...,3]*255]).clip(0,255).astype('u1')
R=['nail','coin','shackle','candle','tooth','idol'];sv(np.hstack([lit(n) for n in R]),'relics',88)
b=[Image.fromarray(lit(n)) for n in('boundd','boundk')];W=Image.new('RGBA',(640,440))
for i,m in enumerate(b):W.paste(m.resize((320,440),3),(i*320,0))
W.save(A+'faces.webp',quality=86)
t=Image.fromarray(rd('title.c'));t.save(A+'title.webp',quality=80,method=6);t.crop((0,120,864,1400)).resize((400,593),3).save(A+'thumb.jpg',quality=82)
s=t.crop((182,120,682,620)) if False else t.crop((102,150,762,810));
for z in(180,192,512):s.resize((z,z),3).save(A+f'icon-{z}.png')
# worn iron for panels, cut from the wall's own stone
w=rd('wall0.c')[...,:3].astype('f4');n=rd('wall0.n').astype('f4')/255
p=w[1240:1752,256:768];q=n[1240:1752,256:768];l=(.6+.9*(q[...,1]-.5)-.5*(q[...,0]-.5))[...,None];p=p*l*.42;p=(p*.55+p.mean((0,1))*.25);p=np.minimum(p,p[::-1]*.5+p*.5);Image.fromarray(p.clip(0,255).astype('u1')).save(A+'slab.webp',quality=70)
import os;print(sum(os.path.getsize(A+f) for f in os.listdir(A))//1024,'KB')
