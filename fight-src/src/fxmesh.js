/* 見やすさのための絵：飛び道具の玉と、手足の軌跡。
   光を足すだけ（加算）だと 明るい背景で消えるので、まん中は白、まわりは色、ふちは暗い色で 必ず形が見えるようにする */
import*as T from'three';
const PRE={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,side:T.DoubleSide,toneMapped:false};
const NZ='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}\n';
/* 玉：1まいの板。前が +x。tail 0〜1 で 尾の長さ */
export class Ball{constructor(sc){this.u={t:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},tail:{value:1}};
  const g=new T.PlaneGeometry(4,2);g.translate(-1,0,0);
  this.m=new T.Mesh(g,new T.ShaderMaterial({...PRE,uniforms:this.u,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:NZ+`varying vec2 p;uniform float t,tail;uniform vec3 a,b;void main(){float r=length(p),an=atan(p.y,p.x);
    float sw=n2(vec2(an*2.2+r*9.-t*14.,r*7.-t*5.));float R=.40+.012*sin(an*5.-t*22.)+.07*(sw-.5);float d=r/R;
    if(p.x<0.&&tail>.01){float L=2.3*tail,k=clamp(-p.x/L,0.,1.);float w=.37*pow(max(1.-k,0.),.75)*(1.+.45*(n2(vec2(p.x*4.+t*16.,p.y*5.))-.5)*(.3+k));float yy=p.y+.10*sin(p.x*5.+t*20.)*k;d=min(d,max(abs(yy)/max(w,.001),0.)+k*.55);}
    float fi=n2(vec2(p.x*7.+t*30.,p.y*13.))*.6+n2(vec2(p.x*15.+t*46.,p.y*27.))*.4;float core=smoothstep(.62,.22,d+(fi-.5)*.55),body=smoothstep(1.06,.74,d+(fi-.5)*.25),rim=smoothstep(1.30,.95,d);
    vec3 c=mix(b*.05,mix(b,a,smoothstep(.95,.35,d)*.8+.7*(fi-.5)),body);c=mix(c,vec3(1.),core);
    float gl=.34*exp(-max(d-1.,0.)*1.7)*smoothstep(1.,.55,abs(p.y))*smoothstep(-3.,-2.4,p.x);
    gl_FragColor=vec4(c*rim+b*gl*(1.-rim),rim*.9);
    #include <colorspace_fragment>
    }`}));this.m.renderOrder=4;this.m.visible=false;this.m.frustumCulled=false;sc.add(this.m)}
 set(x,y,z,f,k,t,a,b,tail){const m=this.m;m.visible=true;m.position.set(x,y,z);m.scale.set(f*k,k,1);const u=this.u;u.t.value=t;u.a.value.set(a);u.b.value.set(b);u.tail.value=tail}}
/* 軌跡：当てる手足の 先と 途中を おぼえて、帯でつなぐ */
const N=9,S=4,ROW=(N-1)*S+1;
export class Trail{constructor(sc){const g=this.g=new T.BufferGeometry();this.P=new Float32Array(ROW*6);const uv=new Float32Array(ROW*4),ix=[];for(let i=0;i<ROW;i++){uv.set([i/(ROW-1),0,i/(ROW-1),1],i*4);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}
  g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);this.u={c:{value:new T.Color()},o:{value:0},cl:{value:0}};
  this.m=new T.Mesh(g,new T.ShaderMaterial({...PRE,uniforms:this.u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 u;uniform vec3 c;uniform float o,cl;void main(){float k=pow(clamp(1.-u.x,0.,1.),1.5),e=u.y;float s=smoothstep(0.,.75,e)*smoothstep(1.,.93,e);if(cl>.5){float q=abs(fract(e*3.)-.5)*2.;s=smoothstep(.75,.2,q)*smoothstep(0.,.12,e);}
    float w=smoothstep(.72,.95,e)*(1.-cl)+cl*s*.6;vec3 q=mix(c,vec3(1.),w*.8);float al=s*k*o;gl_FragColor=vec4(q*al,al*.55);
    #include <colorspace_fragment>
    }`}));this.m.frustumCulled=false;this.m.renderOrder=4;this.m.visible=false;sc.add(this.m);this.h=[];this.fade=0;this.id=''}
 push(a,b,id){if(id!==this.id){this.h=[];this.id=id}this.h.unshift([...a,...b]);if(this.h.length>N)this.h.length=N;this.fade=1}
 tick(dt,live,col,cl){if(!live){this.fade=Math.max(0,this.fade-dt*7);if(!this.fade)this.h.length=0}const h=this.h;this.m.visible=h.length>2&&this.fade>0;if(!this.m.visible)return;if(col!=null)this.u.c.value.set(col);this.u.cl.value=cl?1:0;this.u.o.value=this.fade*.9*(this.op??1);
  const at=i=>h[Math.max(0,Math.min(h.length-1,i))];for(let i=0;i<ROW;i++){const x=i/S,j=Math.floor(x),f=x-j,p0=at(j-1),p1=at(j),p2=at(j+1),p3=at(j+2);for(let z=0;z<6;z++)this.P[i*6+z]=.5*(2*p1[z]+(p2[z]-p0[z])*f+(2*p0[z]-5*p1[z]+4*p2[z]-p3[z])*f*f+(3*p1[z]-p0[z]-3*p2[z]+p3[z])*f*f*f)}this.g.attributes.position.needsUpdate=true}}
/* 流れる帯：体の1点が 通った道を、先が細い 光の帯で つなぐ（ラッシュ） */
const M=14;
export class Streak{constructor(sc,w){this.w=w;const g=new T.BufferGeometry();this.P=new Float32Array(M*6);const uv=new Float32Array(M*4),ix=[];for(let i=0;i<M;i++){uv.set([i/(M-1),0,i/(M-1),1],i*4);if(i)ix.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}g.setAttribute('position',new T.BufferAttribute(this.P,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(ix);this.g=g;this.u={t:{value:0},o:{value:0},s:{value:Math.random()*9}};
  this.m=new T.Mesh(g,new T.ShaderMaterial({...PRE,uniforms:this.u,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NZ+`varying vec2 u;uniform float t,o,s;void main(){float x=clamp(u.x,0.,1.),e=1.-abs(u.y-.5)*2.;float n=n2(vec2(x*5.+t*9.+s,u.y*5.+s*3.))*.6+n2(vec2(x*13.+t*17.,u.y*11.+s))*.4;float a=smoothstep(0.,.45,e)*smoothstep(x*1.05-.25,x*1.05+.12,n+.12)*(1.-x);float c=smoothstep(.55,1.,e)*(1.-x)*n;vec3 q=mix(vec3(.02,.55,.22),vec3(.62,1.,.76),c);float al=a*o;gl_FragColor=vec4(q*al,al*.62);
    #include <colorspace_fragment>
    }`}));this.m.frustumCulled=false;this.m.renderOrder=4;this.m.visible=false;sc.add(this.m);this.h=[];this.f=0}
 tick(dt,live,p,t){if(live){if(!this.f)this.h.length=0;this.f=1;this.h.unshift([p.x,p.y,p.z-.05]);if(this.h.length>M)this.h.length=M}else{this.f=Math.max(0,this.f-dt*5);if(this.h.length>3)this.h.length--}const h=this.h;this.m.visible=this.f>0&&h.length>3;if(!this.m.visible)return;this.u.t.value=t;this.u.o.value=this.f*.95;
  for(let i=0;i<M;i++){const k=i/(M-1)*(h.length-1),j=Math.min(h.length-2,Math.floor(k)),f=k-j,a=h[j],b=h[j+1],x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,z=a[2]+(b[2]-a[2])*f;let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1,w=this.w*(.55+.45*Math.sin(Math.min(1,i/4)*1.57))*(1-i/M*.55);dx/=l;dy/=l;this.P.set([x-dy*w,y+dx*w,z,x+dy*w,y-dx*w,z],i*6)}this.g.attributes.position.needsUpdate=true}}
/* 墨：インパクトの合図。mode 0＝背中で うずをまく 大筆（k 0〜1 で のびる）、1＝当たった瞬間の しぶき。
   光（加算）ではなく 黒と朱の「塗り」なので、明るい夕日でも 夜でも 同じように見える */
export class Ink{constructor(sc,ord=2){this.u={k:{value:0},o:{value:0},md:{value:0},s:{value:0},t:{value:0},c:{value:new T.Color(0xff2a14)}};
  this.m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({...PRE,uniforms:this.u,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NZ+`varying vec2 p;uniform float k,o,md,s,t;uniform vec3 c;
   void main(){float r=length(p),an=atan(p.y,-p.x);float A=0.,B=0.,W=0.;
    if(md<.5){ // うず：2まわり半の筆あと。外へ行くほど太い
      float th=(an+3.14159)/6.28318;for(int i=0;i<3;i++){float q=th+float(i);if(q>2.45)break;float R=.13+q*.285,w=.045+q*.062;float d=(r-R)/w;float br=n2(vec2(d*7.+s,q*5.))*.65+n2(vec2(d*19.+s,q*11.))*.35;float end=smoothstep(k*2.6,k*2.6-.35,q+(br-.5)*.5);float ed=smoothstep(1.,.78,abs(d)+(br-.5)*.55)*smoothstep(.0,.16,br+.12*end-.10)*end;A=max(A,ed);B=max(B,ed*smoothstep(.05,.75,d+(br-.5)*.9));W=max(W,ed*smoothstep(.10,.0,abs(q-k*2.6+.25))*smoothstep(.5,.75,br));}}
    else{ // しぶき：前へ大きく とびちる
      float n=n2(vec2(an*2.7+s,s))*.55+n2(vec2(an*7.+s*2.,1.))*.45,sp=pow(n,2.2)*1.55*(.75+.45*max(0.,p.x/(r+.01)));float R=(.20+sp)*min(1.,.35+k*3.);float br=n2(vec2(an*22.+s,r*3.));A=smoothstep(R,R-.10,r+(br-.5)*.10);vec2 g=p*9.+s,ig=floor(g);float h=h2(ig);float dr=smoothstep(.30*h,.30*h-.1,length(fract(g)-.5))*step(.66,h)*smoothstep(R+.45,R,r)*step(r,.15+k*3.);A=max(A,dr);B=smoothstep(R*.42,R*.80,r+(br-.5)*.25);W=smoothstep(.17,.05,r)*(1.-k);A*=smoothstep(1.,.86,r);}
    vec3 q=mix(vec3(.012,.008,.012),c,B);q=mix(q,vec3(1.,.93,.80),W);float al=A*o;gl_FragColor=vec4(q*al,al);
    #include <colorspace_fragment>
    }`}));this.m.renderOrder=ord;this.m.visible=false;this.m.frustumCulled=false;sc.add(this.m)}
 set(x,y,z,sx,sy){this.m.position.set(x,y,z);this.m.scale.set(sx,sy,1)}
 go(md,k,o,t){this.u.md.value=md;this.u.k.value=k;this.u.o.value=o;this.u.t.value=t;this.m.visible=o>.01}}
