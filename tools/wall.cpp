#include "sdf.h"
// Ash Halls walls. x -1..1, y -1.5..1.5, front near z=0
static int VAR=0;
static float blocks(V p,float&id){float rh=.3f;float y=p.y+10;int r=floorf(y/rh);float best=9;for(int k=-1;k<2;k++){int R=r+k;float yc=(R+.5f)*rh-10;float bw=.42f+.16f*hs(R,VAR,3);float off=hs(R,VAR,9)*bw;int c=floorf((p.x+off+20)/bw);for(int j=-1;j<2;j++){int C=c+j;float xc=(C+.5f)*bw-off-20;float g=.013f+.012f*hs(C,R,1);V q=p-V(xc,yc,-.2f+(hs(C,R,5+VAR)-.5f)*.12f);q=rz(q,(hs(C,R,6)-.5f)*.075f);q=ry(q,(hs(C,R,7)-.5f)*.12f);q=rx(q,(hs(C,R,8)-.5f)*.14f);float d=box(q,V(bw*.5f-g,rh*.5f-g,.2f),.03f);if(d<best){best=d;id=hs(C,R,11);}}}return best;}
static R map(V p){float id=0;float big=fbm(p*2.3f+V(VAR*5),3)-.45f;float d=blocks(p,id);d+=big*.05f;
 // broken corners
 float e;vor(p*4.2f+V(VAR*3.f,1,0),&e);float ch=fbm(p*6+V(9),3);d=smax(d,-(ell(V(fr(p.x*1.3f+.31f*VAR)-.5f,fr(p.y*1.1f+.17f)-.5f,p.z*1.2f-.02f),V(.10f+.2f*ch,.06f+.16f*ch,.1f))-.0f)/1.3f,.05f);
 R r{d,0};r=un(r,{p.z+.17f+big*.06f,1});
 if(VAR==0){ // pilasters + iron band
  V q=p;q.x=fabsf(p.x);float pl=box(q-V(.92f,0,-.06f),V(.13f,3,.17f),.03f)+big*.03f;float fl=fabsf(fr((q.x-.92f)*14)-.5f);pl+=.012f*ss(.2f,.0f,fl)*(fabsf(q.x-.92f)<.09f);r=un(r,{pl*.9f,0});
  float bd=box(p-V(0,1.02f,-.03f),V(3,.055f,.085f),.012f);V s=p-V(roundf(p.x/.25f)*.25f,1.02f,.055f);r=un(r,{std::min(bd,ell(s,V(.026f,.026f,.022f))),2});
  float bd2=box(p-V(0,-1.08f,-.03f),V(3,.055f,.085f),.012f);V s2=p-V(roundf(p.x/.25f)*.25f,-1.08f,.055f);r=un(r,{std::min(bd2,ell(s2,V(.026f,.026f,.022f))),2});
  for(int i=-1;i<2;i+=2){V a=p-V(.56f*i,.72f,.09f);r=un(r,{std::min(tor(a,.085f,.014f),sph(a-V(0,.1f,-.03f),.035f)),2});r=un(r,{chain(p,V(.56f*i,.97f,.06f),V(.56f*i,.8f,.1f),.036f),2});}
 }
 if(VAR==1){ // niches of skulls
  for(int sx=-1;sx<2;sx+=2)for(int k=-1;k<4;k++){float yc=.98f-k*.98f;V q=p-V(.72f*sx,yc,-.02f);float arch=std::max(fabsf(q.x)-.17f,fabsf(q.y+.05f)-.15f);arch=std::min(arch,hypotf(q.x,q.y-.1f)-.17f);float hole=std::max(arch,-(q.z+.26f));r.d=smax(r.d,-hole,.02f);r=un(r,{std::max(fabsf(arch-.025f)-.022f,fabsf(q.z-.0f)-.05f)*.8f+big*.02f,0});r=un(r,{q.z+.2f,1});
   if(fabsf(q.x)<.35f&&fabsf(q.y)<.4f){float a=(hs(k,sx+3,2)-.5f);V s=q-V(.01f,-.1f,-.09f);r=un(r,{skull(ry(rz(s,a*.4f),a*1.1f),.2f),3});if(hs(k,sx+3,5)>.4f){V s3=q-V(.085f*(a>0?-1:1),.045f,-.12f);r=un(r,{skull(ry(rz(s3,-a*.9f),-a),.17f),3});}for(int c=0;c<2;c++){V w=q-V(-.12f+.24f*c,-.17f,-.02f);float hh=.03f+.05f*hs(k,c,sx+9);r=un(r,{smin(cyl(w,.022f,hh,.01f),ell(w+V(0,hh,0),V(.04f,.014f,.035f)),.03f),4});}}}
 }
 if(VAR==2){ // two eroded saints flanking
  for(int sx=-1;sx<2;sx+=2){V q=p-V(.76f*sx,.05f,-.03f);if(fabsf(q.x)>.45f)continue;float er=fbm(p*7,3)*.05f;float arch=std::max(fabsf(q.x)-.215f,fabsf(q.y+.08f)-.72f);arch=std::min(arch,hypotf(q.x,q.y-.64f)-.215f);r.d=smax(r.d,-std::max(arch,-(q.z+.2f)),.02f);r=un(r,{std::max(fabsf(arch-.03f)-.026f,fabsf(q.z)-.07f)*.8f+big*.02f,0});r=un(r,{q.z+.17f,1});
   V b=q;float w=mix(.18f,.10f,ss(-.75f,.40f,b.y));float fold=.013f*sinf(b.x*62+sinf(b.y*5)*1.4f)*ss(.32f,-.1f,b.y);float bod=ell(V(b.x,std::max(fabsf(b.y+.2f)-.55f,0.f),b.z+.08f),V(w+.02f,.1f,.12f))+fold;V ar=q;ar.x=fabsf(q.x);bod=smin(bod,cap(ar,V(.03f,.37f,-.03f),V(.125f,.30f,-.03f),.065f),.07f);float hd=ell(q-V(0,.51f,-.0f),V(.095f,.15f,.11f));hd=smin(hd,cap(q,V(0,.6f,-.03f),V(0,.68f,-.05f),.05f,.01f),.06f);hd=smax(hd,-ell(q-V(0,.485f,.10f),V(.062f,.092f,.085f)),.02f);bod=smin(bod,hd,.05f);bod=smin(bod,cap(ar,V(.135f,.27f,-.0f),V(.125f,.05f,.06f),.05f),.05f);bod=smin(bod,cap(ar,V(.125f,.05f,.06f),V(.012f,.15f,.11f),.036f,.024f),.03f);bod=smin(bod,cap(q,V(0,.13f,.12f),V(0,.24f,.115f),.022f,.008f),.03f);er*=.6f;r=un(r,{skull(q-V(0,.475f,.03f),.105f),0});
   r=un(r,{(bod+er)*.7f,0});}
 }
 // central seal: worn disc with obelisk
 {V q=p-V(0,.0f,-.0f);float rr=hypotf(q.x,q.y);if(rr<.6f){float er=fbm(p*8+V(3),3)*.03f;float dsc=cyl(rx(q,1.5708f),.40f,.05f,.014f)+er*.8f;dsc=smax(dsc,-cyl(rx(q-V(0,0,.06f),1.5708f),.255f,.034f,.01f),.012f);float ring=std::min(tor(q-V(0,0,.048f),.378f,.021f),tor(q-V(0,0,.05f),.272f,.015f))+er*.5f;float a=atan2f(q.y,q.x);float k=roundf(a/(6.2832f/16));float aa=k*(6.2832f/16);V g=rz(q,-aa)-V(.325f,0,.05f);float gl=std::min(box(g,V(.026f,.006f,.012f),.003f),box(g-V((hs(k,3)-.5f)*.04f,0,0),V(.005f,.02f,.012f),.003f))+er*.35f;float w=mix(.075f,.035f,ss(-.2f,.17f,q.y));float ob=box(q-V(0,-.03f,.03f),V(w,.165f,.038f),.008f);ob=std::min(ob,std::max(fabsf(q.x)*.86f+(q.y-.185f)*.5f,std::max(-(q.y-.12f),fabsf(q.z-.03f)-.038f)))+er*.4f;float s=std::min({dsc,ring,gl,ob});r=un(r,{s*.8f,0});}}
 return r;}
static float bump(V p,int m){if(m==2)return .004f*fbm(p*40,3)+.006f*ss(.5f,.7f,fbm(p*14,3));if(m==3)return .005f*fbm(p*30,3);if(m==4)return .003f*fbm(p*20,2);
 float f=.022f*fbm(p*9,5);float pit=ss(.33f,.05f,vor(p*26+V(fbm(p*5,2)*3)));float e;vor(p*5.5f+V(fbm(p*4,3)*1.6f),&e);return f-.007f*pit*ss(.42f,.6f,fbm(p*3+V(4),3))-.011f*ss(.035f,.0f,e)*ss(.45f,.6f,fbm(p*2.2f+V(8),3));}
static Mat mat(V p,V n,int m,float ao){Mat o;float f=fbm(p*5,4),g=fbm(p*17+V(3),3);if(m==2){V ir=mix(V(.17f,.155f,.15f),V(.30f,.135f,.065f),ss(.45f,.62f,f));o.c=ir*(.7f+.6f*g);return o;}if(m==3){o.c=mix(V(.52f,.46f,.36f),V(.25f,.18f,.12f),ss(.35f,.65f,f)*.8f)*(.75f+.5f*g);return o;}if(m==4){o.c=V(.62f,.54f,.40f)*(.8f+.4f*g);return o;}
 float id=0;blocks(p,id);V a=mix(V(.31f,.295f,.28f),V(.225f,.215f,.21f),id);a=mix(a,V(.33f,.28f,.215f),ss(.5f,.75f,fbm(p*1.7f+V(6),3))*.6f);a=a*(.62f+.8f*g);a=mix(a,V(.09f,.085f,.085f),ss(.48f,.7f,fbm(V(p.x*7,p.y*1.3f,p.z*3)+V(1),4))*.75f); // soot runs
 a=mix(a,V(.52f,.50f,.47f),ss(.35f,.9f,n.y)*.55f*ss(.35f,.6f,f)); // ash settles on ledges
 if(m==1)a=a*.45f;o.c=a;return o;}
int main(int c,char**v){int s=c>1?atoi(v[1]):512;for(VAR=0;VAR<3;VAR++){if(c>2&&atoi(v[2])!=VAR)continue;Scene S;S.map=map;S.bump=bump;S.mat=mat;S.w=s*2;S.h=s*4.3f;S.half=1;S.zf=.34f;S.zb=-.34f;S.ao=.12f;S.step=.7f;S.ssn=c>3?atoi(v[3]):1;bake(S,"/tmp/bake/wall"+std::to_string(VAR));}}
