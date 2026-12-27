// The wall, the guardians, the thralls and the pick, all lit by one lantern.
const Scene = (() => {
  const VS = `#version 300 es
  in vec2 a;uniform vec4 uBox;uniform vec2 uRot;uniform float uAsp;out vec2 q;out vec2 P;
  void main(){q=a*.5+.5;vec2 v=a*uBox.zw;v=vec2(v.x*uRot.x-v.y*uRot.y,v.x*uRot.y+v.y*uRot.x)+uBox.xy;P=v;gl_Position=vec4(v.x,v.y/uAsp,0.,1.);}`;
  const LIGHT = `
  uniform vec3 uL;uniform vec3 uLc;uniform vec3 uG;uniform vec3 uGc;uniform vec3 uAmb;uniform float uT;uniform float uExp;out vec4 o;
  float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float N2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
  vec3 tone(vec3 c,vec2 s){c*=uExp;c=1.-exp(-c*2.3);c=pow(c,vec3(1./1.75));float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g),c,.92);return c+(H(s+fract(uT)*vec2(17.,31.))-.5)*.035;}
  vec3 lamp(vec3 L,vec3 col,vec3 p,vec3 n,float gl,float sh,float k){vec3 l=L-p;float d=length(l);l/=d;float nl=max(dot(n,l),0.);vec3 h=normalize(l+vec3(0,0,1));return col*(nl*sh/(.12+d*d*k)*(1.+0.*gl)+pow(max(dot(n,h),0.),26.)*gl*sh/(.25+d*d*k));}`;
  const WALL = `#version 300 es
  precision highp float;in vec2 q;in vec2 P;uniform sampler2D A,N,K;uniform vec2 uCam;uniform float uZoom,uFlip,uAspW;uniform float uDmg,uRotK,uGone,uWake,uDim,uBleed;uniform vec4 uHit[10];uniform vec4 uSh;uniform vec2 uFoot;uniform vec3 uTint;uniform int uQ;
  ${LIGHT}
  vec2 W(vec2 p){vec2 u=vec2(p.x*uFlip*.5+.5,.5-p.y/4.3);return u;}
  float Z(vec2 p){return (texture(N,W(p)).b-.5)*.68;}
  void main(){vec2 p=(P-uCam)/uZoom+uCam*0.;p=(P-uCam)/uZoom;
   vec2 k=mat2(cos(uRotK),-sin(uRotK),sin(uRotK),cos(uRotK))*p;vec2 ku=k*vec2(.42,-.42)+.5;vec3 cr=texture(K,ku).rgb;cr.g=mix(1.,cr.g,smoothstep(.0,.06,min(min(ku.x,1.-ku.x),min(ku.y,1.-ku.y))));
   float gone=0.;if(uGone>0.){gone=uGone*1.35-cr.b;if(gone>.12)discard;}
   vec2 w=W(p);vec4 nz=texture(N,w);vec3 alb=texture(A,w).rgb;alb*=alb*1.0+.35;alb*=uTint;vec3 n=vec3(nz.xy*2.-1.,0.);n.x*=uFlip;n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));float z=(nz.b-.5)*.68;
   // cracks open outward from the seal as the layer fails
   float open=clamp((uDmg-cr.r*.92)*2.6,0.,1.);float wd=open*(.042+.18*uDmg*uDmg)*(.25+1.5*N2(k*34.))*(1.25-.55*length(k));float line=1.-smoothstep(wd*.6,wd+.03,cr.g);line*=step(.001,open);
   float e=1.5/1024.;vec2 cg=vec2(texture(K,ku+vec2(e,0)).g-cr.g,texture(K,ku+vec2(0,e)).g-cr.g);cg=vec2(cg.x,-cg.y);cg=vec2(cos(uRotK)*cg.x+sin(uRotK)*cg.y,-sin(uRotK)*cg.x+cos(uRotK)*cg.y);
   float lip=open*smoothstep(wd+.22,wd,cr.g)*(1.-line);n=normalize(n-vec3(cg*7.*lip,0.));alb=mix(alb,alb*.10,line);alb=mix(alb,alb*1.5+.03,lip*.5);z-=line*.05;
   // where the pick has bitten
   for(int i=0;i<10;i++){vec4 h=uHit[i];if(h.w<=0.)continue;vec2 d=p-h.xy;float r=length(d);if(r>h.z*1.8)continue;float a=N2(d*38.+h.xy*91.)*.7+N2(d*90.+h.xy*17.)*.3;float c=smoothstep(h.z*(.55+.75*a),h.z*(.12+.35*a),r)*h.w;n=normalize(mix(n,normalize(vec3(d/h.z*.9+(a-.5)*1.1,.55)),c*.85));alb=mix(alb,uTint*vec3(.34,.32,.30)*(.55+.6*a),c*.7);z-=c*.035;}
   vec3 X=vec3(p,z);float ao=1.;
   // the lantern throws real shadows off the stone
   float sh=1.;if(uQ>0){vec3 l=uL-X;float jit=H(gl_FragCoord.xy+fract(uT)*7.);float st=min(length(l.xy),.62)/length(l.xy+1e-4);vec3 dl=l*st/float(uQ);X.z+=.006;vec3 c=X+dl*(.25+jit*.5);for(int i=0;i<uQ;i++){c+=dl;float hh=Z(c.xy);sh=min(sh,1.-smoothstep(-.004,.05,hh-c.z));if(sh<.03)break;}}
   if(uSh.w>0.){vec2 d=(p-uSh.xy-(uSh.xy-uL.xy)*vec2(.18,.10))/uSh.z;float b=smoothstep(1.25,.45,length(d*vec2(1.25,.92)));sh*=1.-.86*b*uSh.w;ao*=1.-.6*b*uSh.w;}
   float gl=.05+.10*(1.-smoothstep(.1,.5,alb.r));vec3 c=alb*(uAmb*ao+lamp(uL,uLc,X,n,0.,sh,2.7)+lamp(uG,uGc,X,n,0.,1.,5.))+lamp(uL,uLc,X,n,1.,sh,2.7)*gl*.35;
   float wt=uBleed*smoothstep(.45,.75,N2(vec2(p.x*9.,p.y*.9+uT*.03)))*smoothstep(.2,.9,n.z);c=mix(c,c*vec3(.75,.10,.07),wt*.8);
   float hot=line*smoothstep(.68,1.,uDmg)*pow(smoothstep(wd*.62,0.,cr.g),2.)*smoothstep(.75,.0,length(k)-uDmg*.45);c+=vec3(1.5,.30,.05)*hot*(.10+.75*N2(k*7.+uT*.4))*uDmg;
   if(uWake>0.){float reach=smoothstep(uWake*1.25,uWake*1.25-.25,length(k)*.62);float g=((1.-smoothstep(.0,.055,cr.g))*1.5+(1.-smoothstep(.0,.42,cr.g))*.22)*reach*min(uWake*1.6,1.);c=c*(1.-.5*reach*uWake)+vec3(1.5,.13,.03)*g*(.35+.65*N2(k*5.-uT*1.3));}
   if(uGone>0.){float ed=smoothstep(-.10,.12,gone);c*=1.-ed*.8;c+=vec3(1.2,.35,.08)*smoothstep(.02,.12,gone)*.35;}
   float fl=smoothstep(uFoot.x+.42,uFoot.x-.08,P.y);c*=1.-.93*fl;c*=1.-.5*uSh.w*step(.001,uSh.w);c*=uDim;float v=length((P-vec2(uCam.x,uCam.y))*vec2(.62,.40));c*=1.-.55*smoothstep(.35,1.05,v);
   o=vec4(tone(c,gl_FragCoord.xy),1.);}`;
  const SPR = `#version 300 es
  precision highp float;in vec2 q;in vec2 P;uniform sampler2D A,N;uniform vec4 uUv;uniform vec2 uRot;uniform float uFlipS,uFlash,uGoneS,uZ,uEm,uDim,uRim,uAlpha;uniform vec3 uTint;
  ${LIGHT}
  void main(){vec2 u=vec2(uFlipS<0.?1.-q.x:q.x,1.-q.y);u=uUv.xy+u*uUv.zw;vec4 c=texture(A,u);if(c.a<.02)discard;vec3 nz=texture(N,u).xyz;vec3 n=vec3(nz.xy*2.-1.,0.);n.x*=uFlipS;n.xy=vec2(n.x*uRot.x-n.y*uRot.y,n.x*uRot.y+n.y*uRot.x);n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));
   vec3 alb=c.rgb*(c.rgb+.35)*uTint;vec3 X=vec3(P,uZ+n.z*.08);vec3 r=alb*(uAmb*1.2+lamp(uL,uLc,X,n,0.,1.,2.1)+lamp(uG,uGc,X,n,0.,1.,5.))+lamp(uL,uLc,X,n,1.,1.,2.1)*.045;
   float rim=pow(1.-n.z,2.5);r+=rim*alb*vec3(.5,.62,.95)*uRim*(.35+max(n.y,0.));
   float em=nz.b*smoothstep(.12,.5,c.r);r+=em*c.rgb*vec3(1.5,.62,.18)*uEm*(.75+.35*N2(P*9.+vec2(0.,-uT*1.6)));r+=uFlash*alb*vec3(3.4,2.5,1.6)+uFlash*.05*vec3(1.,.6,.3);
   float a=c.a*uAlpha;if(uGoneS>0.){float d=N2(q*9.)*.6+N2(q*31.)*.25+(1.-q.y)*.35;float g=uGoneS*1.3-d;if(g>0.)discard;r=mix(r,vec3(2.2,.65,.12),smoothstep(-.10,-.0,g)*.9);}
   o=vec4(tone(r*uDim,gl_FragCoord.xy)*a,a);}`;
  let g, cv, pw, ps, T = {}, asp = 2, q = 10, scale = 1, W = 1, HH = 1, ok = false;
  const prog = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); const u = {}; const n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i).name; u[a.replace('[0]', '')] = g.getUniformLocation(p, a); } return { p, u }; };
  const img = {};
  const fetchImg = async (n, v) => { const r = await fetch(`art/${n}?v=${v}`); if (!r.ok) throw new Error(n); return createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); };
  const tex = (im, mip) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); if (mip) { g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); } else g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); return t; };
  const NAMES = ['wall0', 'wall0n', 'wall1', 'wall1n', 'wall2', 'wall2n', 'gaoler', 'gaolern', 'warden', 'wardenn', 'pick', 'pickn', 'thralls', 'thrallsn', 'boundd', 'bounddn', 'boundk', 'boundkn'];
  function build() {
    g = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'default' }); if (!g) return false;
    pw = prog(VS, WALL); ps = prog(VS, SPR); const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); for (const n in img) T[n] = tex(img[n], n !== 'crack'); return true;
  }
  async function init(c, v, onp) {
    cv = c; let n = 0; const all = [...NAMES.map(x => [x, x + '.webp']), ['crack', 'crack.png']];
    await Promise.all(all.map(async ([k, f]) => { img[k] = await fetchImg(f, v); onp && onp(++n / all.length); }));
    try { ok = build(); } catch (e) { console.error(e); ok = false; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; }); cv.addEventListener('webglcontextrestored', () => { try { ok = build(); } catch (e) { } });
    return ok;
  }
  function size(w, h, dpr) { if (!cv) return; W = w; HH = h; const s = Math.min(dpr, 1.5) * scale; cv.width = Math.max(2, Math.round(w * s)); cv.height = Math.max(2, Math.round(h * s)); asp = h / w; }
  const bind = (P, a, n) => { g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, T[a]); g.uniform1i(P.u.A, 0); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, T[n]); g.uniform1i(P.u.N, 1); };
  const common = (P, f, L) => { g.useProgram(P.p); g.uniform1f(P.u.uAsp, asp); g.uniform3fv(P.u.uL, L || f.L); g.uniform3fv(P.u.uLc, f.Lc); g.uniform3fv(P.u.uG, f.G); g.uniform3fv(P.u.uGc, f.Gc); g.uniform3fv(P.u.uAmb, f.amb); g.uniform1f(P.u.uT, f.t % 512); g.uniform1f(P.u.uExp, f.exp); };
  const NOHIT = new Float32Array(40);
  function wall(f, w, o) {
    const u = pw.u; bind(pw, 'wall' + w.v, 'wall' + w.v + 'n'); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, T.crack); g.uniform1i(u.K, 2);
    g.uniform4f(u.uBox, 0, 0, 1, asp); g.uniform2f(u.uRot, 1, 0); g.uniform2f(u.uCam, f.cam[0], f.cam[1]); g.uniform1f(u.uZoom, Math.max(1, asp / 2.12) * o.zoom); g.uniform1f(u.uFlip, w.flip); g.uniform1f(u.uRotK, w.rot); g.uniform1f(u.uDmg, o.dmg); g.uniform1f(u.uGone, o.gone); g.uniform1f(u.uWake, f.wake); g.uniform1f(u.uDim, o.dim); g.uniform1f(u.uBleed, w.bleed || 0);
    g.uniform4fv(u.uHit, o.hits || NOHIT); g.uniform4f(u.uSh, ...(o.sh || [0, 0, 1, 0])); g.uniform2f(u.uFoot, f.foot, 0); g.uniform3fv(u.uTint, w.tint); g.uniform1i(u.uQ, q); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
  function sprite(f, s) {
    const u = ps.u; bind(ps, s.a, s.a + 'n'); const c = Math.cos(s.r || 0), d = Math.sin(s.r || 0); g.uniform4f(u.uBox, s.x, s.y, s.w, s.h); g.uniform2f(u.uRot, c, d); g.uniform4fv(u.uUv, s.uv || [0, 0, 1, 1]); g.uniform1f(u.uFlipS, s.flip || 1); g.uniform1f(u.uFlash, s.flash || 0); g.uniform1f(u.uGoneS, s.gone || 0); g.uniform1f(u.uZ, s.z || 0); g.uniform1f(u.uEm, s.em == null ? 1 : s.em); g.uniform1f(u.uDim, s.dim == null ? 1 : s.dim); g.uniform1f(u.uRim, s.rim == null ? 1 : s.rim); g.uniform1f(u.uAlpha, s.alpha == null ? 1 : s.alpha); g.uniform3fv(u.uTint, s.tint || [1, 1, 1]); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  }
  function draw(f) {
    if (!ok) return; g.viewport(0, 0, cv.width, cv.height); g.disable(g.BLEND); common(pw, f, [f.L[0] - f.cam[0], f.L[1] - f.cam[1], f.L[2]]); g.uniform3f(pw.u.uG, f.G[0] - f.cam[0], f.G[1] - f.cam[1], f.G[2]);
    if (f.next) wall(f, f.next, f.nextO); wall(f, f.wall, f.wallO); g.enable(g.BLEND); common(ps, f); for (const s of f.sprites) sprite(f, s);
  }
  return { init, size, draw, get ok() { return ok; }, get aspect() { return asp; }, quality(s, k) { scale = s; q = k; }, get q() { return q; } };
})();
