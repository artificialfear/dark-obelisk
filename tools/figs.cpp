#include "sdf.h"
#include <cstring>
enum{CLOTH=1,IRON,BONE,FLESH,BRONZE,WOOD,EMBER,DARK,LEATHER,GOLD,WAX,FLAME,BLOOD,STONE,EYE};
static float seed=0;
static float bump(V p,int m){switch(m){case CLOTH:case BLOOD:return .013f*fbm(V(p.x*13,p.y*3.2f,p.z*13),4)+.0022f*noise(p*80);case IRON:case BRONZE:case GOLD:return .006f*fbm(p*30,3)+.008f*ss(.5f,.72f,fbm(p*11+V(5),3));case BONE:return .006f*fbm(p*26,4);case FLESH:return .009f*fbm(p*15,4);case WOOD:case LEATHER:return .010f*fbm(V(p.x*40,p.y*4,p.z*40),3);case STONE:return .014f*fbm(p*12,4);case EMBER:return .02f*fbm(p*18,3);}return 0;}
static Mat mat(V p,V n,int m,float ao){Mat o;float f=fbm(p*6+V(seed),4),g=fbm(p*22+V(3),3),k=.65f+.7f*g;switch(m){
 case CLOTH:o.c=mix(V(.15f,.115f,.095f),V(.075f,.065f,.07f),ss(.35f,.65f,f))*k*1.25f;o.c=mix(o.c,V(.25f,.22f,.19f),ss(.55f,.8f,g)*.35f);break;
 case BLOOD:o.c=mix(V(.17f,.038f,.028f),V(.07f,.026f,.024f),ss(.35f,.65f,f))*k*1.2f;break;
 case IRON:o.c=mix(V(.20f,.19f,.19f),V(.30f,.145f,.075f),ss(.46f,.66f,f)*.85f)*k*1.15f;break;
 case BONE:o.c=mix(V(.60f,.53f,.41f),V(.27f,.19f,.12f),ss(.38f,.68f,f)*.85f)*(.75f+.5f*g);break;
 case FLESH:o.c=mix(V(.40f,.34f,.29f),V(.24f,.15f,.13f),ss(.4f,.68f,f))*(.7f+.6f*g);break;
 case BRONZE:o.c=mix(V(.36f,.235f,.105f),V(.135f,.215f,.175f),ss(.43f,.62f,fbm(V(p.x*7,p.y*2.5f,p.z*7),4)))*k*1.2f;break;
 case GOLD:o.c=mix(V(.58f,.38f,.13f),V(.17f,.10f,.05f),ss(.4f,.65f,f)*.9f)*k*1.2f;break;
 case WOOD:o.c=mix(V(.21f,.135f,.08f),V(.09f,.06f,.045f),ss(.3f,.7f,fbm(V(p.x*30,p.y*3,p.z*30),3)))*1.3f;break;
 case LEATHER:o.c=V(.17f,.09f,.055f)*k*1.3f;break;case WAX:o.c=V(.62f,.52f,.36f)*(.8f+.4f*g);break;case STONE:o.c=mix(V(.27f,.25f,.24f),V(.11f,.10f,.10f),ss(.35f,.65f,f))*k*1.2f;break;
 case DARK:o.c=V(.004f,.004f,.005f);break;case EMBER:{float h=ss(.42f,.66f,fbm(p*9+V(2),4));o.c=mix(V(.05f,.025f,.02f),V(1,.36f,.07f),h);o.em=h;break;}case FLAME:o.c=V(1,.62f,.2f);o.em=1;break;case EYE:o.c=V(1,.5f,.16f);o.em=1;break;}return o;}
static float hand(V p,float s){ // gripping fist round a shaft along y, knuckles at +z
 p=p/s;float d=ell(p,V(.42f,.45f,.4f));for(int i=0;i<4;i++){float y=.36f-.24f*i;d=smin(d,cap(p,V(-.32f,y,.22f),V(.12f,y-.02f,.48f),.115f),.05f);d=smin(d,cap(p,V(.12f,y-.02f,.48f),V(.42f,y,.2f),.105f,.08f),.04f);}d=smin(d,cap(p,V(-.2f,.4f,.3f),V(.25f,.6f,.4f),.12f,.09f),.06f);return d*s*.85f;}
static float robe(V p,float yT,float yB,float rT,float rB,float zs,float n){ // tattered skirt
 float t=cl((yT-p.y)/(yT-yB));float r=mix(rT,rB,powf(t,.8f));V q(p.x,p.y,p.z/zs);float a=atan2f(q.x,q.z);float w=.03f*t*(sinf(a*9+sinf(p.y*3+n)*1.1f+n)+.6f*sinf(a*17+n*3+p.y*2));float d=(hypotf(q.x,q.z)-r-w-.035f*(fbm(p*3+V(n),3)-.45f));float rag=.20f*fbm(V(a*4+n,n,1),3)+.05f*sinf(a*19);d=std::max(d,(yB+rag)-p.y);d=smax(d,p.y-yT,.06f);return d*.62f*std::min(1.f,zs+.1f);}
// ---------- The Bell Warden
static R warden(V p){R r{9,0};
 V m=p;m.x=fabsf(p.x);
 r=un(r,{robe(p,.36f,-1.02f,.26f,.60f,.62f,1),CLOTH});
 r=un(r,{robe(p-V(0,0,.03f),.18f,-.62f,.29f,.44f,.72f,4.2f),BLOOD});
 float sh=smin(ell(p-V(0,.27f,-.02f),V(.40f,.18f,.24f)),cap(m,V(.12f,.33f,-.02f),V(.40f,.18f,0),.12f,.10f),.12f);sh+=.02f*fbm(p*6,3);r=un(r,{sh*.8f,CLOTH});
 // iron pauldrons, layered
 for(int i=0;i<3;i++){V q=m-V(.40f+.035f*i,.27f-.085f*i,.02f);q=rz(q,.55f+.18f*i);float s=ell(q,V(.17f,.085f,.19f));s=std::max(s,-ell(q+V(0,.035f,0),V(.17f,.085f,.2f)));r=un(r,{s*.7f,IRON});}
 for(int i=0;i<3;i++){V a=V(.34f+.075f*i,.345f-.035f*i,.06f);r=un(r,{cap(m,a,a+V(.03f+.02f*i,.10f,.01f),.018f,.002f),IRON});}
 // arms down to the clapper
 r=un(r,{(smin(cap(m,V(.45f,.14f,.0f),V(.43f,-.13f,.16f),.10f,.095f),cap(m,V(.43f,-.13f,.16f),V(.12f,-.14f,.34f),.09f,.075f),.06f)+.03f*(fbm(V(p.x*8,p.y*12,p.z*8),3)-.4f))*.8f,CLOTH});
 r=un(r,{cap(p,V(-.17f,-.11f,.33f),V(-.03f,-.07f,.37f),.045f),FLESH});r=un(r,{cap(p,V(.17f,-.15f,.33f),V(.03f,-.20f,.37f),.045f),FLESH});
 r=un(r,{hand(p-V(0,-.055f,.385f),.10f),FLESH});r=un(r,{hand(ry(p-V(0,-.205f,.385f),.3f),.10f),FLESH});
 // clapper: haft and iron ball
 r=un(r,{cap(p,V(0,.10f,.385f),V(0,-.70f,.40f),.026f,.03f)+.004f*sinf(p.y*90),IRON});r=un(r,{smin(ell(p-V(0,-.78f,.40f),V(.155f,.165f,.155f)),cyl(p-V(0,-.62f,.40f),.06f,.05f,.02f),.06f),IRON});r=un(r,{tor(rx(p-V(0,-.78f,.40f),1.5708f),.155f,.018f),BRONZE});
 r=un(r,{tor(p-V(0,.145f,.385f),.045f,.014f),IRON});
 // chains over the breast
 r=un(r,{chain(p,V(-.33f,.27f,.2f),V(.0f,.04f,.30f),.045f),IRON});r=un(r,{chain(p,V(.33f,.27f,.2f),V(.0f,.04f,.30f),.045f),IRON});
 // little bells on the belt
 for(int i=0;i<4;i++){float x=-.33f+.22f*i;float yb=-.36f-.07f*hs(i,2);V q=p-V(x,yb,.34f-.10f*fabsf(x));r=un(r,{chain(p,V(x*.95f,-.16f,.30f-.1f*fabsf(x)),V(x,yb+.05f,.34f-.1f*fabsf(x)),.024f),IRON});float rr=.026f+.028f*ss(.03f,-.045f,q.y);float bl=std::max(hypotf(q.x,q.z)-rr,fabsf(q.y)-.045f);r=un(r,{smax(bl,ell(q,V(.08f,.055f,.08f)),.01f)*.8f,BRONZE});}
 // the bell
 {V q=p-V(0,.62f,.03f);q=rz(q,.10f);q=rx(q,.10f);float y=q.y;float rr=.175f+.045f*ss(.18f,-.05f,y)+.095f*powf(cl((-y+.02f)/.24f),2.2f);float o=hypotf(q.x,q.z)-rr;float dome=ell(q-V(0,.10f,0),V(.19f,.17f,.19f));float b=y>.10f?dome:o;b=std::max(b,-(y+.235f));float in=hypotf(q.x,q.z)-(rr-.028f);in=std::max(in,y-.14f);b=smax(b,-in,.012f);
  for(float yy:{-.19f,-.165f,.06f,.085f})b=smin(b,tor(rx(q-V(0,yy,0),1.5708f),.175f+.045f*ss(.18f,-.05f,yy)+.095f*powf(cl((-yy+.02f)/.24f),2.2f),.007f),.012f);
  // the broken face
  float jag=.035f*(fbm(V(q.x*16,q.y*16,1),3)-.45f)*2;float cr=std::max(fabsf(q.x-.02f*sinf(q.y*22)-.012f)-(.012f+.085f*ss(.10f,-.20f,y))-jag,-q.z);cr=std::max(cr,y-.19f);b=smax(b,-cr,.008f);r=un(r,{b*.62f,BRONZE});
  r=un(r,{std::max(ell(q-V(0,-.02f,-.01f),V(.135f,.2f,.13f)),-9.f),DARK});r=un(r,{skull(rx(q-V(.012f,-.125f,.05f),.12f),.185f),BONE});
  V e=q-V(.012f,-.125f,.05f);e.x=fabsf(e.x);r=un(r,{sph(e-V(.0245f,-.004f,.052f),.0125f),EYE});
  r=un(r,{tor(q-V(0,.30f,0),.045f,.018f),BRONZE});}
 return r;}
// ---------- The Cinder Gaoler
static R gaoler(V p){R r{9,0};V m=p;m.x=fabsf(p.x);
 r=un(r,{robe(p,-.22f,-1.02f,.25f,.46f,.7f,2.7f),CLOTH});
 // torso: starved, ribs open over the coals
 V t=rx(p-V(0,.06f,0),-.18f);float to=ell(t,V(.30f,.36f,.21f));to=smin(to,cap(m,V(.06f,.40f,-.06f),V(.37f,.25f,.03f),.13f,.09f),.12f);to+=.022f*(fbm(p*9,3)-.45f);float open=ell(t-V(0,-.03f,.17f),V(.165f,.235f,.15f));to=smax(to,-open,.03f);r=un(r,{to*.85f,FLESH});
 for(int i=0;i<6;i++){float y=.155f-.075f*i;V a(.015f,y+.035f,.205f),b(.13f,y,.215f),c(.21f,y-.05f,.12f);float d=std::min(cap(V(fabsf(t.x),t.y,t.z),a,b,.017f),cap(V(fabsf(t.x),t.y,t.z),b,c,.017f,.02f));r=un(r,{d,BONE});}
 r=un(r,{cap(t,V(0,.2f,.205f),V(0,-.12f,.215f),.02f,.012f),BONE});
 r=un(r,{ell(t-V(0,-.04f,.03f),V(.16f,.22f,.12f))+.03f*fbm(p*14,3),EMBER});
 // arms: too long
 float ar=smin(cap(m,V(.42f,.24f,.03f),V(.56f,-.13f,.10f),.085f,.055f),cap(m,V(.56f,-.13f,.10f),V(.47f,-.50f,.24f),.06f,.042f),.05f);ar=smin(ar,ell(m-V(.43f,.26f,.03f),V(.13f,.12f,.13f)),.05f);r=un(r,{ar*.9f,FLESH});
 r=un(r,{hand(ry(m-V(.465f,-.56f,.25f),-.2f),.085f),FLESH});for(int i=0;i<4;i++){V a=V(.415f+.032f*i,-.61f,.275f);r=un(r,{cap(m,a,a+V(.004f,-.085f,.015f),.016f,.004f),BONE});}
 r=un(r,{tor(rx(rz(m-V(.485f,-.43f,.22f),.18f),1.35f),.062f,.024f),IRON});
 r=un(r,{chain(p,V(-.485f,-.46f,.28f),V(-.40f,-.98f,.33f),.05f),IRON});
 // keys in the right hand
 r=un(r,{tor(p-V(.47f,-.70f,.29f),.085f,.012f),IRON});for(int i=0;i<4;i++){float a=-.65f+.42f*i;V q=rz(p-V(.47f+.085f*sinf(a),-.70f-.085f*cosf(a),.29f+.012f*i),-a*.7f);float k=std::min({tor(q-V(0,-.02f,0),.022f,.007f),cap(q,V(0,-.04f,0),V(0,-.17f,0),.009f),box(q-V(.022f,-.155f,0),V(.02f,.012f,.006f),.002f),box(q-V(.018f,-.125f,0),V(.016f,.007f,.006f),.002f)});r=un(r,{k,i&1?BRONZE:IRON});}
 // cage head
 {V q=rz(p-V(0,.61f,.10f),-.07f);q=rx(q,.12f);float ry_=q.y;float rad=.185f*(1-.9f*powf(cl((ry_-.06f)/.24f),2.f));float a=atan2f(q.x,q.z);float n=10,k=roundf(a/(6.2832f/n))*(6.2832f/n);V b=ry(q,-k);float bar=hypotf(b.x,b.z-std::max(rad,.0f))-.0125f;bar=std::max(bar,fabsf(ry_-.02f)-.25f);r=un(r,{bar*.7f,IRON});for(float y:{-.225f,-.06f,.075f}){float R_=.185f*(1-.9f*powf(cl((y-.06f)/.24f),2.f));r=un(r,{tor(rx(q-V(0,y,0),1.5708f),R_,.017f),IRON});}
  r=un(r,{cyl(q-V(0,-.235f,0),.19f,.022f,.01f),IRON});r=un(r,{cap(q,V(0,.27f,0),V(0,.38f,0),.02f,.004f),IRON});
  r=un(r,{skull(rx(q-V(0,-.075f,.01f),.10f),.27f),BONE});V e=q-V(0,-.075f,.01f);e.x=fabsf(e.x);r=un(r,{sph(e-V(.036f,.002f,.068f),.021f),EYE});r=un(r,{ell(q-V(0,-.19f,0),V(.15f,.045f,.15f))+.02f*fbm(p*20,2),EMBER});
  V c=q;c.x=fabsf(q.x);r=un(r,{cap(c,V(.14f,-.24f,.02f),V(.23f,-.31f,.04f),.03f,.045f),IRON});}
 r=un(r,{chain(p,V(-.30f,.31f,.15f),V(.22f,-.20f,.30f),.05f),IRON});
 return r;}
// ---------- thralls, side view swinging. T 0..1
static float T=0;static int KN=0;
static R worker(V p){R r{9,0};float s=T<.5f?ss(0,.5f,T):T<.62f?1-powf((T-.5f)/.12f,1.6f):0;float A=mix(-.55f,2.15f,s),B=mix(-.95f,2.75f,s);float ln=mix(.5f,.08f,s);bool k=KN;
 V hip(-.12f,-.22f,0),ch=hip+V(sinf(ln)*.40f,cosf(ln)*.40f,0),hd=ch+V(sinf(ln+.35f)*.2f,cosf(ln+.35f)*.2f,0),sh=ch+V(.01f,-.02f,0);float w=k?1.45f:1;
 int sk=k?IRON:FLESH;
 // legs
 for(int i=-1;i<2;i+=2){V f=i<0?V(-.36f,-.93f,-.09f):V(.14f,-.93f,.09f);V kn=i<0?V(-.13f,-.58f,-.09f):V(.17f,-.56f,.1f);V h=hip+V(0,-.02f,.08f*i);float d=smin(cap(p,h,kn,.075f*w,.055f*w),cap(p,kn,f,.05f*w,.036f*w),.03f);d=smin(d,cap(p,f,f+V(.12f,-.01f,0),.035f*w,.025f*w),.03f);r=un(r,{d,sk});if(k)r=un(r,{ell(p-kn,V(.09f,.085f,.09f)),IRON});}
 float to=smin(ell(rz(p-(hip+ch)*.5f,ln),V(.115f*w,.29f,.13f*w)),ell(rz(p-ch,ln),V(.13f*w,.15f,.165f*w)),.08f);if(!k){V q=rz(p-ch,ln);to+=.014f*sinf(q.y*70)*ss(.12f,-.02f,fabsf(q.y+.05f));for(int i=0;i<6;i++){float u=i/5.f;V b=mix(hip,ch,u)+V(-cosf(ln),sinf(ln),0)*.115f;to=smin(to,sph(p-b,.026f),.02f);}}
 r=un(r,{to*.85f,k?IRON:FLESH});r=un(r,{robe(rz(p-hip,0)+V(0,.0f,0),.05f,-.42f,.13f*w,.21f*w,.95f,k?5.f:2.f),k?BLOOD:CLOTH});
 if(k){r=un(r,{ell(rz(p-sh-V(0,.03f,.17f),ln),V(.15f,.12f,.12f)),IRON});V q=rz(p-hd-V(0,.03f,0),ln*.6f);float he=smax(cyl(q,.125f,.155f,.03f),ell(q,V(.16f,.21f,.16f)),.02f);he=smax(he,-box(q-V(.12f,.02f,0),V(.05f,.012f,.2f)),.005f);he=smin(he,box(q-V(.115f,0,0),V(.014f,.15f,.014f)),.01f);r=un(r,{he*.8f,IRON});r=un(r,{sph(q-V(.10f,.02f,.045f),.014f),EYE});}
 else{V q=rz(p-hd-V(.03f,.02f,0),ln*.4f);r=un(r,{skull(ry(q,-1.35f),.225f),BONE});float ho=ell(q-V(-.035f,.02f,0),V(.145f,.165f,.14f));ho=smax(ho,-ell(q-V(.09f,-.02f,0),V(.13f,.15f,.12f)),.02f);r=un(r,{ho*.8f+.01f*fbm(p*9,2),CLOTH});r=un(r,{tor(rx(p-(ch+hd)*.5f,1.4f),.075f,.022f),IRON});r=un(r,{chain(p,(ch+hd)*.5f+V(-.07f,-.02f,.05f),hip+V(-.26f,-.2f,.1f),.045f),IRON});}
 V hn=sh+V(sinf(A+.75f)*0+cosf(A-.0f)*.33f,sinf(A)*.33f,0);V ax(cosf(B),sinf(B),0);
 for(int i=-1;i<2;i+=2){V S=sh+V(0,0,.13f*i*w),H=hn+ax*(i>0?-.05f:.10f)+V(0,0,.03f*i);V mid=(S+H)*.5f;V dir=norm(H-S);V el=mid+V(dir.y,-dir.x,0)*.11f+V(0,0,.05f*i);float d=smin(cap(p,S,el,.055f*w,.042f*w),cap(p,el,H,.042f*w,.032f*w),.02f);r=un(r,{d,sk});r=un(r,{sph(p-H,.05f*(k?1.2f:1)),sk});}
 V b0=hn-ax*.22f,b1=hn+ax*(k?.50f:.46f);r=un(r,{cap(p,b0,b1,.02f*(k?1.3f:1)),WOOD});V u(-ax.y,ax.x,0);V q=p-b1;V l(dot(q,ax),dot(q,u),q.z);
 if(k){r=un(r,{std::min(box(l,V(.085f,.20f,.095f),.015f),box(l,V(.095f,.03f,.105f),.01f)),IRON});}
 else{float cv=l.y*l.y*.9f;V z(l.x+cv,l.y,l.z);float th=mix(.038f,.004f,cl(fabsf(l.y)/.27f));r=un(r,{std::max(box(z,V(th,.27f,th*.8f),.003f),-9.f)*.8f,IRON});}
 return r;}
static R bound(V p){ // kneeling, arms hung from chains, facing us
 R r{9,0};bool k=KN;V m=p;m.x=fabsf(p.x);float w=k?1.35f:1;int sk=k?IRON:FLESH;
 float to=smin(ell(p-V(0,-.12f,0),V(.17f*w,.30f,.12f*w)),cap(m,V(.03f,.10f,0),V(.19f*w,.13f,0),.085f*w),.09f);if(!k){float rb=fabsf(p.x)-.02f;to+=.014f*sinf(p.y*62+fabsf(p.x)*12)*ss(.0f,.05f,rb)*ss(-.22f,-.12f,p.y)*ss(.12f,.04f,p.y)*(p.z>0);to=smax(to,-ell(p-V(0,-.27f,.13f),V(.10f,.09f,.05f)),.05f);}else{to=smin(to,box(p-V(0,-.05f,.13f),V(.015f,.2f,.03f),.01f),.05f);}
 r=un(r,{to*.85f,sk});r=un(r,{robe(p,-.28f,-.86f,.17f*w,.36f*w,.75f,k?5.f:2.f),k?BLOOD:CLOTH});
 r=un(r,{smin(cap(m,V(.13f,-.48f,.10f),V(.20f*w,-.70f,.30f),.09f*w,.07f*w),cap(m,V(.20f*w,-.70f,.30f),V(.21f*w,-.84f,.10f),.065f*w,.05f),.03f),sk});if(k)r=un(r,{ell(m-V(.27f,-.70f,.33f),V(.10f,.10f,.08f)),IRON});
 float ar=smin(cap(m,V(.20f*w,.13f,0),V(.40f,.26f,.06f),.055f*w,.042f*w),cap(m,V(.40f,.26f,.06f),V(.50f,.58f,.04f),.042f*w,.03f*w),.03f);r=un(r,{ar*.9f,sk});V H=m-V(.51f,.63f,.05f);float hd=ell(H,V(.04f*w,.05f*w,.025f));for(int i=0;i<4;i++)hd=smin(hd,cap(H,V(-.025f+.018f*i,.04f,0),V(-.035f+.026f*i,.115f,.03f),.011f*w,.006f),.012f);r=un(r,{hd*.8f,k?IRON:FLESH});
 r=un(r,{tor(rx(rz(m-V(.505f,.575f,.045f),-.25f),1.3f),.052f*w,.022f),IRON});r=un(r,{chain(m,V(.52f,.585f,.08f),V(.70f,1.25f,.0f),.055f),IRON});
 if(k){r=un(r,{ell(m-V(.27f,.16f,.02f),V(.14f,.115f,.13f)),IRON});V q=rx(p-V(0,.27f,.10f),.35f);float he=smax(cyl(q,.13f,.165f,.03f),ell(q,V(.17f,.215f,.17f)),.02f);he=smax(he,-box(q-V(0,.025f,.13f),V(.10f,.011f,.06f)),.005f);he=smin(he,box(q-V(0,-.01f,.125f),V(.013f,.15f,.016f)),.01f);for(int i=0;i<3;i++)he=smax(he,-sph(V(fabsf(q.x),q.y,q.z)-V(.05f,-.05f-.035f*i,.12f),.009f),.004f);r=un(r,{he*.8f,IRON});r=un(r,{box(q-V(0,.025f,.06f),V(.09f,.02f,.03f)),DARK});r=un(r,{chain(p,V(-.32f,.2f,.16f),V(.3f,-.25f,.22f),.05f),IRON});}
 else{V q=rx(p-V(.0f,.27f,.10f),.42f);q=rz(q,.16f);r=un(r,{skull(q,.27f),BONE});V e=q;e.x=fabsf(e.x);r=un(r,{sph(e-V(.036f,.0f,.07f),.012f),EYE});float ho=ell(q-V(0,.03f,-.045f),V(.17f,.20f,.15f));ho=smax(ho,-ell(q-V(0,-.03f,.10f),V(.125f,.17f,.16f)),.02f);ho=smin(ho,ell(p-V(0,.11f,-.02f),V(.17f,.08f,.11f)),.06f);r=un(r,{(ho+.02f*fbm(p*9,2))*.8f,CLOTH});r=un(r,{tor(rx(p-V(0,.13f,.05f),1.2f),.095f,.024f),IRON});r=un(r,{chain(p,V(0,.10f,.15f),V(.06f,-.55f,.26f),.05f),IRON});}
 return r;}
// ---------- the pick
static R pick(V p){R r{9,0};float bend=.03f*sinf(p.y*2.2f);V q=p-V(bend,0,0);r=un(r,{cap(q,V(0,-2.6f,0),V(0,.62f,0),.052f,.044f)+.012f*(fbm(V(p.x*20,p.y*3,p.z*20),3)-.4f),WOOD});
 for(int i=0;i<9;i++){float y=-.62f+.052f*i;r=un(r,{tor(rx(rz(q-V(0,y,0),.22f),1.5708f),.056f,.017f),LEATHER});}for(int i=0;i<4;i++){r=un(r,{tor(rx(rz(q-V(0,.30f+.04f*i,0),-.2f),1.5708f),.052f,.014f),LEATHER});}
 V h=q-V(0,.56f,0);float cv=.30f*h.x*h.x+.12f*fabsf(h.x*h.x*h.x);V z(h.x,h.y+cv,h.z);float L=h.x>0?.80f:.66f;float u=cl(fabsf(h.x)/L);float th=h.x>0?mix(.088f,.006f,powf(u,1.15f)):mix(.088f,.075f,u);float tz=h.x>0?mix(.07f,.006f,u):mix(.07f,.008f,powf(u,1.4f));float hd=box(z,V(L,th,tz),.006f);float e;vor(V(p.x*5,p.y*5,2),&e);hd+=.012f*ss(.4f,.8f,fbm(p*9,3));hd=smin(hd,box(h,V(.10f,.115f,.085f),.02f),.03f);r=un(r,{hd*.6f,IRON});
 for(int s=-1;s<2;s+=2){V b=h-V(.0f,.055f*s,.088f);r=un(r,{ell(b,V(.03f,.03f,.02f)),IRON});}
 // glyphs cut in the iron, lit from inside
 for(int i=0;i<4;i++){float x=.17f+.12f*i;V g=z-V(x,0,.066f-.052f*(x/L));float d=std::min(box(g,V(.008f,.036f-.005f*i,.014f)),box(rz(g-V(.014f,.012f-.02f*(i&1),0),.7f),V(.02f,.006f,.014f)));r=un(r,{d,EYE});}
 // a finger bone tied on
 r=un(r,{chain(p,V(.06f,.36f,.05f),V(.11f,.16f,.07f),.028f),IRON});V f=p-V(.115f,.10f,.07f);r=un(r,{std::min({cap(f,V(0,.04f,0),V(.012f,-.05f,0),.013f),sph(f-V(0,.045f,0),.02f),sph(f-V(.012f,-.055f,0),.018f)}),BONE});return r;}
// ---------- relics
static R nail(V p){p=rz(p,.62f);R r{9,0};float b=.05f*sinf(p.y*3.2f);V q=p-V(b,0,0);float w=mix(.115f,.006f,cl((.62f-p.y)/1.5f));r=un(r,{box(q-V(0,-.1f,0),V(w,.75f,w),.01f)*.7f+.02f*(fbm(p*7,3)-.4f),IRON});r=un(r,{box(ry(q-V(0,.68f,0),.3f),V(.24f,.065f,.24f),.05f)+.02f*fbm(p*8,3),IRON});r=un(r,{(tor(rx(rz(q-V(0,.2f,0),.3f),1.5708f),.13f,.028f)),BLOOD});r=un(r,{(tor(rx(rz(q-V(0,.12f,0),-.2f),1.5708f),.125f,.028f)),BLOOD});return r;}
static R coin(V p){p=ry(rx(p,.28f),-.38f);R r{9,0};V q=rx(p,1.5708f);float d=cyl(q,.72f+.02f*fbm(p*5,2),.07f,.03f);d=smax(d,-cyl(q-V(0,.09f,0),.6f,.05f,.02f),.02f);d=smin(d,tor(p-V(0,0,.05f),.52f,.016f),.02f);for(int i=0;i<24;i++){float a=i*.2618f;d=std::min(d,sph(p-V(.565f*cosf(a),.565f*sinf(a),.05f),.017f));}r=un(r,{d*.8f,GOLD});float w=mix(.15f,.07f,ss(-.35f,.25f,p.y));float ob=box(p-V(0,-.05f,.05f),V(w,.3f,.10f),.015f);ob=std::min(ob,std::max(fabsf(p.x)*.86f+(p.y-.38f)*.5f,std::max(.25f-p.y,fabsf(p.z-.05f)-.10f)));r=un(r,{ob*.8f,GOLD});r=un(r,{box(p-V(0,-.38f,.05f),V(.27f,.03f,.09f),.01f),GOLD});return r;}
static R shackle(V p){R r{9,0};V q=rx(ry(p-V(-.12f,.06f,0),.45f),-.35f);float a=hypotf(q.x,q.y)-.44f;float d=hypotf(std::max(fabsf(a)-.03f,0.f),std::max(fabsf(q.z)-.13f,0.f))-.035f;d=smax(d,-box(q-V(-.44f,.1f,0),V(.1f,.03f,.3f)),.02f);r=un(r,{d+.02f*(fbm(p*8,3)-.4f),IRON});r=un(r,{box(q-V(.47f,0,0),V(.07f,.13f,.15f),.03f),IRON});for(int s=-1;s<2;s+=2)r=un(r,{sph(q-V(-.42f,.19f*s-.0f,.17f),.045f),IRON});r=un(r,{chain(p,V(.26f,-.08f,.15f),V(.66f,-.78f,.2f),.19f),IRON});return r;}
static R candle(V p){R r{9,0};float d=cyl(p-V(0,-.18f,0),.21f,.42f,.05f)+.03f*(fbm(V(p.x*4,p.y*1.4f,p.z*4),3)-.4f);for(int i=0;i<9;i++){float a=i*.698f+.3f;float l=.15f+.5f*hs(i,4);V t(.21f*cosf(a),.2f,.21f*sinf(a));d=smin(d,cap(p,t,t+V(0,-l,0),.03f,.05f),.05f);}d=smax(d,-ell(p-V(0,.27f,0),V(.15f,.07f,.15f)),.05f);r=un(r,{d*.8f,WAX});r=un(r,{smin(ell(p-V(0,-.62f,0),V(.44f,.08f,.44f)),ell(p-V(0,-.58f,0),V(.3f,.09f,.3f)),.05f),WAX});r=un(r,{cyl(p-V(0,-.71f,0),.5f,.03f,.02f),IRON});r=un(r,{cap(p,V(0,.15f,0),V(.02f,.33f,0),.018f),DARK});V f=p-V(.02f,.50f,0);float w=.085f*sqrtf(cl((f.y+.17f)/.12f))*cl((.27f-f.y)/.3f);r=un(r,{std::max(hypotf(f.x-.03f*f.y,f.z)-w,fabsf(f.y-.04f)-.23f)*.6f,FLAME});
 r=un(r,{(tor(rx(rz(p-V(0,-.12f,0),.14f),1.5708f),.235f,.032f)),CLOTH});return r;}
static R tooth(V p){p=rz(p,-.25f);R r{9,0};float cv=.16f*(p.y+.1f)*(p.y+.1f);V q=p-V(cv,0,0);float t=cl((.5f-p.y)/1.25f);float w=mix(.25f,.01f,powf(t,1.3f));float d=(len(V(q.x,0,q.z*1.15f))-w);d=std::max(d,fabsf(p.y+.12f)-.62f);r=un(r,{d*.7f,BONE});r=un(r,{smin(ell(p-V(.07f,.52f,0),V(.29f,.2f,.24f)),ell(p-V(-.08f,.66f,.02f),V(.13f,.15f,.12f)),.07f)+.05f*(fbm(p*7,3)-.4f),BLOOD});r=un(r,{tor(rx(rz(q-V(0,.28f,0),.1f),1.5708f),.245f,.035f),BRONZE});r=un(r,{tor(p-V(.05f,.80f,0),.09f,.022f),BRONZE});return r;}
static R idol(V p){R r{9,0};V m=p;m.x=fabsf(p.x);float b=smin(ell(p-V(0,-.38f,0),V(.36f,.34f,.27f)),ell(p-V(0,.02f,0),V(.25f,.28f,.2f)),.12f);b=smin(b,cap(m,V(.24f,.13f,0),V(.35f,-.18f,.13f),.075f),.07f);b=smin(b,cap(m,V(.35f,-.18f,.13f),V(.07f,-.17f,.28f),.065f),.05f);b=smin(b,cap(m,V(.16f,-.6f,.12f),V(.42f,-.55f,.25f),.12f,.1f),.08f);b=smin(b,cap(m,V(.42f,-.55f,.25f),V(.1f,-.68f,.33f),.09f,.07f),.05f);r=un(r,{b*.85f,STONE});r=un(r,{skull(p-V(0,.42f,.06f),.50f),STONE});for(int i=0;i<3;i++){V a(.05f+.09f*i,.64f-.05f*i,0);r=un(r,{cap(m,a,a+V(.04f+.07f*i,.2f,-.03f),.035f,.004f),STONE});}
 V e=p-V(0,.42f,.06f);e.x=fabsf(e.x);r=un(r,{sph(e-V(.066f,.0f,.13f),.05f),EMBER});for(int s=-1;s<2;s+=2){r=un(r,{std::min(cap(p,V(.066f*s,.39f,.25f),V(.075f*s,.20f,.255f),.017f),sph(p-V(.075f*s,.17f,.255f),.026f)),BLOOD});}r=un(r,{ell(p-V(0,-.13f,.33f),V(.07f,.075f,.06f)),EMBER});r=un(r,{box(p-V(0,-.80f,.03f),V(.5f,.07f,.38f),.02f),STONE});return r;}
static void go(const char*n,std::function<R(V)>f,int w,int h,float half,float cy=0,float ao=.12f,float cx=0,float tilt=0){Scene S;S.map=f;S.bump=bump;S.mat=mat;S.w=w;S.h=h;S.half=half;S.cy=cy;S.cx=cx;S.zf=1.1f;S.zb=-1.1f;S.ao=ao;S.step=.75f;S.tilt=tilt;bake(S,std::string("/tmp/bake/")+n);}
int main(int c,char**v){float q=c>1?atof(v[1]):1;std::string only=c>2?v[2]:"";auto want=[&](const char*n){return only.empty()||only==n;};auto P=[&](int a){return (int)(a*q);};
 if(want("warden"))go("warden",warden,P(880),P(1200),.77f,.0f);if(want("gaoler"))go("gaoler",gaoler,P(880),P(1200),.77f,.0f);
 if(want("pick"))go("pick",pick,P(720),P(1200),.92f,-.53f);
 for(KN=0;KN<2;KN++){if(want("bound"))go(KN?"boundk":"boundd",bound,P(640),P(880),.80f,.18f);if(want("work"))for(int i=0;i<8;i++){T=i/8.f;go((std::string(KN?"kn":"dg")+std::to_string(i)).c_str(),worker,P(256),P(256),1.0f,-.02f);}}
 struct{const char*n;R(*f)(V);}L[]={{"nail",nail},{"coin",coin},{"shackle",shackle},{"candle",candle},{"tooth",tooth},{"idol",idol}};for(auto&l:L)if(want("relic")){seed+=2;go(l.n,l.f,P(320),P(320),.95f,0,.16f);}}
