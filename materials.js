// Everything outside the picture tube. Each surface is a height map, lit by the shop's two
// fluorescent tubes and then aged: worn where hands go, dusty where they don't. No image files.
const Stuff = (() => {
  let MAX = 2; const gc = document.createElement('canvas');
  let took = 0, gl = null; try { gl = gc.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true }); } catch (e) {}

  const HEAD = `precision highp float;
uniform vec2 S;uniform float M,D,Z;uniform vec4 A;
#define G(r,g,b) pow(vec3(r,g,b)/255.,vec3(2.2))
const vec3 LD=vec3(-.319,-.618,.718),HD=vec3(-.172,-.333,.927);
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){p+=100.+Z;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(.8,.6,-.6,.8)*p*2.03+17.;a*=.5;}return s;}
float ss(float a,float b,float x){return smoothstep(a,b,x);}
float rr(vec2 p,vec2 c,vec2 h,float r){vec2 q=abs(p-c)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float box(vec2 p,float r){return rr(p,S*.5,S*.5,r);}
float cov(float d){return clamp(.5-d*D,0.,1.);}
float rim(float t,float w){t=clamp(t/w,0.,1.);return w*sqrt(max(0.,1.-(1.-t)*(1.-t)));}
float scr(vec2 p,float c,float an,float sp,float w){vec2 i=floor(p/c),f=p-(i+.5)*c,r=h2(i+Z+3.);float a=an+(r.x-.5)*sp;vec2 d=vec2(cos(a),sin(a));f-=(h2(i+Z+9.)-.5)*c*.3;
 float l=c*(.1+.27*r.y),t=clamp(dot(f,d),-l,l),k=length(f-d*t+vec2(-d.y,d.x)*t*t/l*.12*(r.x-.5));return ss(w,w*.15,k)*step(.42,h1(i+Z+5.))*(1.-abs(t)/l*.8);}
float seg(vec2 p,vec2 a,vec2 b){vec2 u=p-a,v=b-a;return length(u-v*clamp(dot(u,v)/dot(v,v),0.,1.));}
vec3 lit(vec3 a,vec3 n,float sp,float sh,float en){float ry=2.*n.z*n.y,d=.42+.81*dot(n,LD);
 float tube=ss(.085,0.,abs(ry+.47))+.7*ss(.07,0.,abs(ry+.72)),room=.1+.5*ss(.3,-1.,ry);
 return a*max(d,.03)+pow(max(dot(n,HD),0.),sh)*sp+en*(tube+room*.07);}
vec3 met(vec3 a,vec3 n,float sp,float sh,float en){return lit(a,n,sp,sh,en)+en*.25*(.1+.5*ss(.3,-1.,2.*n.z*n.y));}
vec4 fin(vec3 c,float a){return vec4(pow(clamp(c,0.,1.),vec3(.4545))*a,a);}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 drop(float d,float w,float k){return vec4(vec3(.09,.055,.0)*k*ss(w,-w*.35,d),k*ss(w,-w*.35,d));}
float H(vec2 p);
vec3 N(vec2 p,float e){float a=H(p);return normalize(vec3(a-H(p+vec2(e,0)),a-H(p+vec2(0,e)),e));}
void screw(vec2 p,vec2 c,float r,float an,inout vec3 col){vec2 q=p-c;float d=length(q);if(d>r+2.)return;
 col*=1.-.6*ss(r+1.6,r-.2,d);float s=sin(an),k=cos(an);vec2 u=mat2(k,s,-s,k)*q;float cr=min(max(abs(u.x)-r*.62,abs(u.y)-r*.17),max(abs(u.y)-r*.62,abs(u.x)-r*.17));
 vec3 n=normalize(vec3(q/r*.75*ss(.35,1.,d/r),1.));vec3 m=met(G(150,146,138)*(.75+.3*vn(p*3.)),n,.5,18.,.5);m=mix(m,G(24,20,16),ss(.35,-.15,cr));m+=.25*ss(.5,.0,abs(length(q-vec2(0,.4))-r*.5))*step(0.,cr)*.3;col=mix(col,m,cov(d-r));}
`;

  // paper: comes out as mid-grey "hard light" laid over the printed element, so creases run through the ink too
  const PAPER = (height, extra, lift) => `float H(vec2 p){vec2 u=p/S;float h=.20*vn(p*1.7)+.17*vn(p*vec2(.45,.6))+1.5*fbm(p*.03);${height}return h;}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M,u=p/S;float d=box(p,A.x);vec3 n=N(p,.7);float r=lit(vec3(1.),n,0.,1.,0.).r;vec3 t=vec3(1.);float gl=0.;
 r*=1.-.035*ss(.55,.75,fbm(p*.05+40.));r*=1.-.05*step(.8,vn(p*vec2(.9,.35)))*vn(p*2.);${extra}
 float e=ss(0.,-1.4,d);r*=.86+.14*e;r=clamp(r,.12,1.7);vec3 c=r<1.?.5*pow(vec3(r),vec3(.6))*t:.5*t+.5*(r-1.)*.55;c+=gl*.5;
 float k=${lift};vec4 sh=drop(rr(p,S*.5+vec2(1.5+2.*k,2.5+5.*k),S*.5-k*1.5,A.x+k*2.),3.5+11.*k,.52-.16*k);
 vec4 o=vec4(c,1.)*cov(d);gl_FragColor=over(o,sh);}`;
  const FOLD = (a, b, k, w) => `{vec2 q=p-S*vec2(${a});vec2 d=normalize(vec2(${b}));float s=dot(q,vec2(-d.y,d.x))+1.6*(vn(p*.06)-.5);h-=${k}*exp(-s*s/${w});h+=${k}*.03*abs(s)*exp(-abs(s)/14.);}`;

  const FS = {
    // hardboard with a grid of holes, rolled with yellow paint more than once. Tiles every 560px.
    wall: `const float T=560.;
float pn(vec2 p,float k){p*=k/T;vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
#define W(x,y) h1(mod(i+vec2(x,y),k)+k)
 return mix(mix(W(0,0),W(1,0),f.x),mix(W(0,1),W(1,1),f.x),f.y);}
vec2 cell(vec2 p,out vec2 f){vec2 c=floor(p/28.);f=p-(c+.5)*28.;c=mod(c,20.);f-=(h2(c+5.)-.5)*.6;return c;}
float H(vec2 p){vec2 f;vec2 c=cell(p,f);float d=length(f),r=3.1+h1(c)*.3;
 return -6.*ss(r+1.1,r-.8,d)*A.x+.55*exp(-pow((d-r-1.9)/1.2,2.))*A.x+.36*pn(p,360.)+.62*pn(p,150.)+1.5*pn(p,44.);}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D,f;vec2 c=cell(p,f);float d=length(f),r=3.1+h1(c)*.3;vec3 n=N(p,.6);n.xy*=.62;n=normalize(n);
 vec3 a=mix(G(255,206,14),G(116,72,38),1.-A.x);if(A.x<.5)a*=.8+.5*pn(p,300.)*pn(p,120.);a*=.94+.1*pn(p,9.);a=mix(a,a*G(214,178,150),.5*ss(.55,.95,pn(p,26.)*pn(p,7.)*1.6)*A.x);
 float hook=step(.8,h1(c+31.))*A.x;float sm=hook*exp(-pow(f.x/1.6,2.))*ss(1.,4.,f.y)*ss(17.,4.,f.y)*(.4+.6*pn(p,210.));a=mix(a,G(104,86,52),.55*sm);
 a=mix(a,G(120,92,30),.28*hook*ss(8.5,3.,d));
 vec3 o=lit(a,n,.025,26.,.012);
 vec3 in_=mix(G(20,12,2),G(120,82,10),ss(-r*.2,r,f.y)*.75);in_=mix(in_,G(10,6,0),ss(-.6,-r,f.y));o=mix(o,in_,cov(d-r)*A.x);
 float dust=step(.93,h1(c+77.))*A.x*ss(4.,1.,length(f-vec2(0,2.2)));o=mix(o,G(150,136,110),dust*.5*cov(d-r));
 gl_FragColor=fin(o,1.);}`,

    // chipboard box wrapped in wood-print vinyl; bottom-left corner has started to peel
    vinyl: `float grain(vec2 p){vec2 q=vec2(p.x*.0052,p.y*.052);q.y+=1.5*fbm(q*vec2(1.6,.8)+3.);float r=q.y*3.3+.5*vn(p*vec2(.02,.5));return abs(fract(r)-.5)*2.;}
float peel(vec2 p){return (p.x+(S.y-p.y))-24.-3.*vn(p*.16);}
float H(vec2 p){float t=-box(p,p.y<S.y*.5?20.:14.);float h=rim(t,7.);h-=.13*ss(.62,.86,vn(p*vec2(.06,1.5)));h+=.13*vn(p*.8);float k=peel(p);h+=2.2*exp(-pow((k-2.)/2.6,2.))-1.6*ss(1.,-1.,k);return h;}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float d=box(p,p.y<S.y*.5?20.:14.),t=-d,g=grain(p);vec3 n=N(p,.7);
 vec3 a=mix(G(74,36,16),G(146,86,40),g*.72+.28*vn(p*vec2(.03,.9)));a=mix(a,G(48,22,10),.55*ss(.62,.86,vn(p*vec2(.06,1.5))));a*=.8+.4*fbm(p*.02);
 float rough=.6+.6*vn(p*.05);vec3 o=lit(a,n,.20*rough,46.,.42*rough);
 vec2 cq=min(p,S-p);float corner=ss(20.,2.,length(cq)),wear=ss(.74,.84,fbm(p*.17)+.34*corner)*ss(5.5,1.,t);float bare=max(wear,ss(1.,-1.,peel(p)));
 vec3 chip=mix(G(196,158,104),G(142,104,62),vn(p*1.1));chip=mix(chip,G(92,62,34),step(.72,vn(p*vec2(.8,1.7)+30.)));o=mix(o,lit(chip,n,0.,1.,0.),bare);
 float k=peel(p);o*=1.-.65*ss(0.,-7.,k)*ss(-13.,-4.,k)*0.-.6*ss(-6.,0.,k)*ss(.6,-.6,k);
 o+=.10*scr(p,46.,.1,1.6,.7)*(.5+vn(p*.4));
 float dust=ss(9.,1.,p.y)*ss(.25,.7,fbm(p*vec2(.09,.3))+.12)*.62;o=mix(o,G(168,158,142),dust);o+=.05*dust*step(.72,vn(p*2.2));
 gl_FragColor=fin(o,cov(d));}`,

    // moulded black front: leather grain on the flat, polished where it falls away to the glass
    bezel: `float inn(vec2 p){float r=(S.x-22.)*.062;return rr(p,S*.5,S*.5-11.,r);}
float H(vec2 p){float t=-box(p,15.),i=inn(p);float s=ss(9.5,-1.,i);float g=abs(vn(p*.95)-.5)+abs(vn(p*.95*mat2(.6,.8,-.8,.6)+9.)-.5);return rim(t,3.2)*1.2-7.5*s*s+.62*g*(1.-s);}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float d=box(p,15.),t=-d,i=inn(p);vec3 n=N(p,.6);float s=ss(9.5,-1.,i);
 vec3 o=lit(G(30,28,28),n,mix(.035,.10,s),mix(9.,30.,s),mix(.03,.13,s));o*=1.-.75*ss(3.,-1.,i)*(p.y<S.y*.5?1.:.35);
 float lo=ss(S.y*.55,S.y-13.,p.y);o=mix(o,G(142,134,120),lo*ss(3.8,.2,i)*ss(.3,.75,fbm(p*vec2(.12,.5)))*.55);
 o=mix(o,G(120,114,104),.35*step(.86,vn(p*1.9))*ss(.5,.7,fbm(p*.05)));o+=.05*scr(p,38.,.6,2.6,.55);
 float tr=ss(2.4,1.7,t);vec3 ch=met(G(120,118,114),normalize(vec3(n.xy*1.4,n.z)),.7,20.,.95);o=mix(o,ch*(.7+.4*vn(p*vec2(.3,.3))),tr*(1.-.7*ss(.66,.76,fbm(p*.13+60.))));
 gl_FragColor=fin(o,cov(d));}`,

    // hairline control plate, a screw in every corner (one was lost)
    plate: `float H(vec2 p){return rim(-box(p,5.),1.8)*.9+.10*vn(p*vec2(.03,3.1))+.05*vn(p*vec2(.4,5.));}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float d=box(p,5.);vec3 n=N(p,.6);n.y+=(p.y/S.y-.42)*.16;n=normalize(n);float hl=vn(p*vec2(.018,2.7))*.6+vn(p*vec2(.07,5.3))*.4;
 vec3 o=met(G(66,60,56)*(.62+.75*hl),n,.10,12.,.26*(.5+hl));
 o*=.93+.14*fbm(p*.03);o+=.07*scr(p,30.,0.,2.8,.5);o=mix(o,o*G(230,214,190),ss(.5,.8,fbm(p*.045+9.)));o*=1.-.25*ss(5.,0.,-d);
 float q=7.;screw(p,vec2(q,q),2.7,.4,o);screw(p,vec2(S.x-q,q),2.7,1.1,o);screw(p,vec2(S.x-q,S.y-q),2.7,.1,o);
 vec2 h=p-vec2(q,S.y-q);float hd=length(h);o=mix(o,G(150,140,126)*.5,.5*ss(3.6,2.4,hd));o=mix(o,mix(G(6,5,4),G(70,58,44),ss(-.5,1.7,h.y)),cov(hd-1.6));
 gl_FragColor=over(fin(o,cov(d)),vec4(0.));}`,

    // knurled skirt, spun-aluminium cap, printed scale round it
    knob: `float H(vec2 p){vec2 q=p-S*.5;float r=length(q),R=S.x*.5,a=atan(q.y,q.x),n=floor(R*2.1);float sk=R-6.;
 return 5.*ss(R,R-2.,r)+.9*abs(sin(a*n*.5))*ss(R-7.,R-5.,r)+3.4*ss(sk+.2,sk-1.6,r)-1.1*ss(sk-3.,0.,r)+.07*vn(vec2(r*3.6,1.));}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;vec2 q=p-S*.5;float r=length(q),R=S.x*.5,a=atan(q.y,q.x),sk=R-6.;vec3 n=N(p,.6);
 vec3 o=lit(G(30,28,28),n,.22,14.,.22);float top=ss(sk,sk-1.2,r);
 float ring=vn(vec2(r*3.6,1.)),an=pow(abs(cos(a+1.15)),14.)+.75*pow(abs(cos(a+2.0)),30.)+.35*pow(abs(cos(a+.2)),8.);vec3 al=G(168,164,156)*(.42+.24*ring+.62*an*(.75+.5*ring));al+=met(vec3(0.),n,.35,24.,.25)*.8;al*=1.-.2*ss(.5,.75,fbm(p*.13));
 al=mix(al,al*G(200,178,150),ss(sk-3.5,sk-1.,r)*.6);o=mix(o,al,top);o+=.18*top*scr(p,9.,1.,3.,.35);
 float an2=mod(a+1.5708+6.2832,6.2832);float k=A.x,st=floor(an2/6.2832*k+.5)*6.2832/k,off=abs(an2-st)*(R+5.);float show=A.y>0.?step(min(st,6.2832-st),A.y):1.;
 float tick=ss(.85,.35,off)*ss(R+2.8,R+3.4,r)*ss(R+7.2,R+6.6,r)*show*(.55+.45*step(.3,vn(p*.9)));vec4 ink=vec4(vec3(.86,.82,.74)*tick*.85,tick*.85);
 gl_FragColor=over(fin(o,cov(r-R)),over(ink,drop(length(q-vec2(2.,4.5))-R+1.,7.,.8)));}`,

    // speaker louvres over brown cloth; somebody has poked one out
    grille: `const float P=7.;float gone(vec2 p){float i=floor(p.y/P),b=floor(S.y/P*.62);return step(abs(i-b),.1)*step(S.x*(.38+.02*sin(p.y*3.)),p.x)*step(p.x,S.x*(.7+.025*sin(p.y*4.+1.)));}
float H(vec2 p){float y=mod(p.y,P)/P;float f=y<.62?sqrt(max(0.,1.-pow(y/.31-1.,2.)))*2.6+2.:-2.;f=mix(f,-2.,gone(p));return min(f,rim(-box(p,5.),2.)*3.-1.)+.12*vn(p*1.6);}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float d=box(p,5.),y=mod(p.y,P)/P;vec3 n=N(p,.6);float slit=max(step(.62,y),gone(p));
 vec3 fin_=lit(G(46,43,42),n,.12,14.,.13);float du=ss(.34,.04,y)*ss(.28,.62,fbm(p*vec2(.11,.3)));fin_=mix(fin_,G(150,141,126),du*.42);
 vec2 w=p*1.55;vec3 cl=G(62,44,28)*(.35+.75*abs(sin(w.x*3.14)*cos(w.y*3.14)));cl*=.35+.65*ss(.6,1.,y);cl=mix(cl,G(120,104,84)*.4,gone(p)*.3);
 vec3 o=mix(fin_,cl,slit);o*=1.-.55*ss(2.5,0.,-d);gl_FragColor=fin(o,cov(d));}`,

    // stainless coin plate, scratched by every coin that missed
    steel: `float H(vec2 p){float s=rr(p,vec2(A.x,S.y*.5),vec2(3.4,A.y),2.4);return rim(-box(p,4.),2.2)+.09*vn(p*vec2(3.3,.04))-1.6*ss(1.8,-.4,s);}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;float d=box(p,4.);vec3 n=N(p,.6);n.y+=(p.y/S.y-.5)*.34;n=normalize(n);float hl=vn(p*vec2(3.1,.03))*.6+vn(p*vec2(6.,.1))*.4;
 vec3 o=met(G(172,172,170)*(.55+.42*hl),n,.22,16.,.42);vec2 q=p-vec2(A.x,S.y*.5);float near=exp(-dot(q*vec2(1.,.55),q)/190.);
 o=mix(o,o*.55+.22,near*max(scr(p,8.,.25,2.4,.42),scr(p+31.,11.,-.4,2.,.42)));o=mix(o,G(96,82,66),.32*ss(.5,.8,fbm(p*.1))*ss(8.,0.,-d));
 float s=rr(p,vec2(A.x,S.y*.5),vec2(1.7,A.y-1.6),1.6);o=mix(o,mix(G(3,3,3),G(38,34,30),ss(-A.y,A.y,q.y)),cov(s));
 if(S.x>60.){screw(p,vec2(S.x-5.5,5.5),2.1,.7,o);screw(p,vec2(S.x-5.5,S.y-5.5),2.1,.2,o);}
 gl_FragColor=over(fin(o,cov(d)),drop(rr(p,S*.5+vec2(1.,2.),S*.5,4.),4.,.75));}`,

    // red push switch in a black well
    power: `float H(vec2 p){float t=-box(p,6.);vec2 q=p-S*.5;return rim(t,4.5)*1.2+.0052*dot(q,q)+.015*vn(p*2.);}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;float d=box(p,6.);vec3 n=N(p,.6);vec3 o=lit(G(188,10,8),n,.5,90.,.6);o*=1.-.3*exp(-dot(p-S*.5-vec2(1,2),p-S*.5)/60.)*ss(.3,.7,vn(p*.5));o+=.1*scr(p,10.,.4,3.,.35);
 float w=rr(p,S*.5+vec2(0,.5),S*.5+3.5,8.);vec3 well=mix(G(6,5,5),G(56,50,48),ss(S.y,S.y+4.,p.y)*ss(-2.,0.,w));vec4 b=fin(well,cov(w));gl_FragColor=over(fin(o,cov(d)),b);}`,

    // white enamelled steel, chipped to rust on the edges, with the ghosts of old labels
    shelf: `float lip(){return S.y-13.;}
float chip(vec2 p){float t=-box(p,5.);float e=ss(6.,0.,min(t,abs(p.y-lip())*2.2+2.5));vec2 c=min(p,S-p);float k=ss(46.,6.,length(vec2(c.x,S.y-p.y)));return .62*fbm(p*.085)+.38*fbm(p*.03+50.)+.05*(vn(p*.9)-.5)+.17*e+.13*k;}
float H(vec2 p){float t=-box(p,5.);float h=rim(t,3.)+.20*vn(p*.30)+.05*vn(p*1.1)+1.6*vn(p*.028);h-=.9*ss(.765,.78,chip(p));h+=1.4*ss(lip()-1.4,lip()+1.,p.y)-2.*exp(-pow((p.y-lip()+1.6)/1.1,2.));return h;}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float d=box(p,5.);vec3 n=N(p,.8);n.y+=(p.y/S.y-.5)*.1;n=normalize(n);
 vec3 a=G(226,218,198)*(.93+.12*fbm(p*.02));a=mix(a,G(196,178,138),.5*ss(.52,.8,fbm(p*.013+7.)));
 float sc=scr(p,84.,.15,1.,1.5)*step(.35,vn(p*.5));a=mix(a,G(78,72,66),.38*sc);a=mix(a,G(150,140,122),.4*scr(p+13.,37.,1.2,2.6,.6));
 vec2 g=p-vec2(S.x*A.x,S.y*A.y);float gb=rr(g,vec2(0),vec2(38,13),1.5);float glue=ss(1.,-1.,gb)*(.25+.75*ss(.45,.6,fbm(p*.16+20.)));a=mix(a,G(160,148,124),glue*.5);a=mix(a,G(244,240,228),.6*ss(1.4,0.,abs(gb))*vn(p*.3));
 vec3 o=lit(a,n,.07,60.,.12);
 float c=chip(p),ru=ss(.768,.79,c);vec3 rust=mix(G(92,44,20),G(150,78,32),vn(p*.9));rust=mix(rust,G(52,30,20),step(.6,vn(p*1.7)));o=mix(o,lit(rust,n,0.,1.,0.),ru);
 float up=chip(p-vec2(0,6.));o=mix(o,o*G(206,150,96),.6*ss(.735,.80,max(up,c))*(1.-ru));
 o*=1.-.72*exp(-max(p.y,0.)/7.)-.3*exp(-p.y/26.);o*=1.-.24*ss(lip()-7.,lip()-1.,p.y)*step(p.y,lip());
 gl_FragColor=fin(o,cov(d));}`,

    // sun-yellowed ABS shell and a blue metal faceplate
    pad: `vec2 fc(){return vec2(S.x*.5,S.y*.5-2.);}float face(vec2 p){return rr(p,fc(),vec2(S.x*.5-9.,S.y*.5-11.),8.);}
float H(vec2 p){float t=-box(p,15.),f=face(p);float h=rim(t,7.);h-=1.5*ss(1.2,-.6,f);h+=.3*vn(p*1.15)*step(0.,f)+.05*vn(p*vec2(.05,4.))*step(f,0.);h-=.9*exp(-pow((p.y-S.y+6.5)/.8,2.));return h;}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float d=box(p,15.),f=face(p);vec3 n=N(p,.7);
 vec3 a=mix(G(222,206,166),G(206,172,104),ss(.32,.72,fbm(p*.011+vec2(3.,8.))+.18*(1.-p.x/S.x)));a*=.95+.08*vn(p*.2);a=mix(a,G(110,84,48),.6*ss(3.2,.2,f)*ss(.2,.6,fbm(p*.2)));a=mix(a,G(84,64,38),.75*exp(-pow((p.y-S.y+6.5)/.9,2.)));
 vec2 cq=vec2(min(p.x,S.x-p.x),S.y-p.y);float held=ss(64.,8.,length(cq));
 vec3 o=lit(a,n,mix(.05,.22,held),mix(12.,30.,held),mix(.05,.15,held));o=mix(o,o*G(206,180,150),.55*held*ss(.35,.65,fbm(p*.09)));
 float hl=vn(p*vec2(.02,3.4));vec3 m=n;m.y+=(p.y-S.y*.5)/S.y*.62-.1;m=normalize(m);vec3 b=lit(G(20,52,128)*(.66+.55*hl),m,.05,18.,.15*(.55+.9*hl));
 float w=exp(-dot((p-vec2(S.x*.79,S.y*.48))/vec2(S.x*.18,S.y*.34),(p-vec2(S.x*.79,S.y*.48))/vec2(S.x*.18,S.y*.34)))+.7*exp(-dot((p-vec2(S.x*.19,S.y*.42))/vec2(S.x*.15,S.y*.32),(p-vec2(S.x*.19,S.y*.42))/vec2(S.x*.15,S.y*.32)));
 b+=.13*(.25+w)*scr(p,17.,.5,3.,.42)+.09*w*scr(p+40.,9.,-.6,3.,.35);b=mix(b,G(48,74,136),.2*w*ss(.4,.7,vn(p*.35)));
 float ln=abs(f+5.);float rub=ss(.34,.5,fbm(p*.08+30.));b=mix(b,G(208,204,190),.8*ss(.9,.35,ln)*rub);
 b*=1.-.55*ss(3.,0.,-f)*(p.y<S.y*.5?1.:.25);b+=.12*ss(1.4,.2,-f)*step(S.y*.5,p.y);
 o=mix(o,b,cov(f));gl_FragColor=fin(o,cov(d));}`,

    // cross key sitting in its cut-out
    cross: `float pl(vec2 p,float g){vec2 q=abs(p-S*.5);float a=S.x*.17;return min(rr(q,vec2(0),vec2(S.x*.5+g,a+g),4.+g),rr(q,vec2(0),vec2(a+g,S.x*.5+g),4.+g));}
float H(vec2 p){vec2 q=p-S*.5;float r=length(q),R=S.x*.5;float h=rim(-pl(p,0.),3.6)*1.3+1.5*r*r/(R*R)-1.7*ss(R*.19,R*.12,r)-.5*exp(-pow((r-R*.2)/1.2,2.));vec2 k=abs(q);float m=max(k.x,k.y),s=min(k.x,k.y);
 h+=.9*(ss(.9,.2,abs(m-R*.84))+ss(.9,.2,abs(m-R*.74)))*ss(R*.22,R*.18,s);return h+.22*vn(p*1.5)*(1.-.7*ss(R*.45,R*.8,k.x));}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;float d=pl(p,0.),R=S.x*.5;vec2 q=p-S*.5;vec3 n=N(p,.6);float gr=ss(R*.35,R*.8,abs(q.x))*ss(.2,.6,fbm(p*.12));
 vec3 o=lit(G(36,36,39),n,.10+.2*gr,14.+18.*gr,.10+.14*gr);o+=.05*scr(p,14.,.3,3.,.4);o=mix(o,G(130,124,112),.4*step(.88,vn(p*1.6))*ss(R*.6,R*.2,abs(q.x))*.6);
 float w=pl(p,2.6);vec3 well=mix(G(3,4,8),G(16,26,54),ss(-2.,2.,w));vec4 b=over(fin(well,cov(w)),vec4(.55,.65,.9,1.)*.32*ss(1.4,.2,w)*ss(0.,R,q.y)*step(0.,w));
 gl_FragColor=over(fin(o,cov(d)),b);}`,

    // moulded collar round a round button, with the grime nobody can reach
    well: `float H(vec2 p){float r=length(p-S*.5),R=S.x*.5;return 1.8*ss(R+5.,R+3.2,r)-4.*ss(R+1.2,R-1.,r);}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;vec2 q=p-S*.5;float r=length(q),R=S.x*.5;vec3 n=N(p,.6);vec3 o=lit(mix(G(216,198,156),G(200,168,104),fbm(p*.05)),n,.14,24.,.13);
 o=mix(o,G(74,54,30),.75*ss(R+2.6,R+.9,r)*(.45+.55*fbm(p*.2)));o=mix(o,G(14,6,4),ss(R+1.,R-.4,r));
 gl_FragColor=over(fin(o,cov(r-R-5.)),drop(length(q-vec2(1.5,3.))-R-4.,5.,.6));}`,

    // glossy red cap, dished by thumbs
    cap: `float H(vec2 p){float r=length(p-S*.5)/(S.x*.5);return 6.*sqrt(max(0.,1.-pow(r,9.)))-4.2*(1.-r*r)+.018*vn(p*1.8);}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;vec2 q=p-S*.5;float R=S.x*.5,r=length(q);vec3 n=N(p,.6);float th=exp(-dot((q-A.xy)/vec2(11.,13.),(q-A.xy)/vec2(11.,13.)))*(.35+.65*vn(p*vec2(.5,.8)));
 vec3 o=lit(G(186,8,10),n,.55*(1.-.8*th),110.,.62*(1.-.8*th));o+=.018*th+.014*th*sin((length(q-A.xy-vec2(0,9.)))*4.2);o+=.12*scr(p,12.,.7,3.,.32);o=mix(o,o*G(150,90,70),ss(R-3.,R,r)*.7);
 gl_FragColor=over(fin(o,cov(r-R)),drop(length(q-vec2(1.,A.z))-R+.5,2.+A.z*.4,.85));}`,

    // rubber START/SELECT
    pill: `float H(vec2 p){return rim(-box(p,6.5),4.)+.3*vn(p*1.7);}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;float d=box(p,6.5);vec3 n=N(p,.6);vec3 o=lit(G(48,47,48),n,.06,7.,.03);o=mix(o,G(150,142,130),.5*step(.84,vn(p*1.5))*ss(.3,.6,vn(p*.4)));
 float w=rr(p,S*.5,S*.5+3.,9.);vec3 c=lit(G(214,196,154),normalize(vec3(0,p.y>S.y*.5?.35:-.35,1.)),.1,20.,.1);c=mix(c,G(20,14,8),ss(1.6,.2,d));gl_FragColor=over(fin(o,cov(d)),fin(c,cov(w)));}`,

    // enamel whiteboard that has never been wiped properly
    board: `float fr(vec2 p){return rr(p,S*.5,S*.5-8.,2.);}float H(vec2 p){float f=fr(p);return rim(-box(p,4.),2.4)*1.2+(f>0.?.12*vn(p*vec2(.05,4.)):0.)-2.2*ss(1.4,-.4,f)+.25*vn(p*.03)*2.;}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;float d=box(p,4.),f=fr(p);vec3 n=N(p,.7);bool side=min(p.x,S.x-p.x)<min(p.y,S.y-p.y);float hl=side?vn(p*vec2(3.,.04)):vn(p*vec2(.04,3.));
 vec3 al=met(G(168,168,166)*(.6+.45*hl),n,.35,18.,.5);vec2 c=min(p,S-p);al=mix(al,lit(G(58,58,62),n,.12,14.,.1),step(max(c.x,c.y),15.));
 vec3 m=n;m.y+=(p.y/S.y-.5)*.2;m=normalize(m);vec3 w=lit(G(236,238,236),m,.05,60.,.05);vec2 u=vec2(p.x+9.*sin(p.y*.035),p.y);float sm=fbm(u*vec2(.012,.13)+4.);w=mix(w,G(150,164,190),.34*ss(.44,.72,sm));w=mix(w,G(214,150,150),.2*ss(.5,.76,fbm(u*vec2(.014,.12)+44.)));
 w=mix(w,G(120,120,124),.35*scr(p,60.,.1,1.,.7));w*=1.-.35*ss(3.,0.,-f)*(p.y<S.y*.5?1.:.4);
 vec3 o=mix(al,w,cov(f));gl_FragColor=over(fin(o,cov(d)),drop(rr(p,S*.5+vec2(2.,5.),S*.5,4.),9.,.5));}`,

    // cut-out sale burst: poster paint on board, every spike bent a little differently
    burst: `vec2 pt(float i){i=mod(i,36.);float a=i/36.*6.2832,o=mod(i,2.);float k=o>.5?.8:1.-mod(i,3.)*.04;return vec2(cos(a),sin(a))*k;}
float star(vec2 p,float g,out float id){vec2 R=S*vec2(.4857,.481);vec2 q=(p-S*.5)/R;float a=mod(atan(q.y,q.x)+6.2832,6.2832)/6.2832*36.;id=floor(a);vec2 u=pt(id)*R,v=pt(id+1.)*R,w=p-S*.5,e=v-u;float s=(e.x*(w.y-u.y)-e.y*(w.x-u.x))/length(e);return -s+g;}
float H(vec2 p){float id;float d=star(p,0.,id);float r=length((p-S*.5)/S);float b=h1(vec2(floor((id+1.)*.5),3.+Z))-.5;return rim(-d,2.)*.9+b*9.*ss(.3,.52,r)*(r-.3)*8.+.5*vn(p*vec2(.12,.9))+.25*vn(p*1.2)+5.*fbm(p*.012);}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M;float id,i2;float d=star(p,0.,id),in_=star(p,A.x,i2);vec3 n=N(p,.8);
 vec2 t=mat2(.985,.17,-.17,.985)*p;float br=vn(t*vec2(.02,.55))*.6+vn(t*vec2(.05,1.6))*.4;vec3 red=mix(G(212,4,26),G(238,30,38),br);red=mix(red,G(170,0,20),.5*ss(.62,.8,vn(t*vec2(.012,.2)+30.)));
 float dry=ss(.60,.74,vn(t*vec2(.03,1.3)+70.))*ss(.42,.7,fbm(t*.022+11.));red=mix(red,G(240,120,100),.55*dry);
 float ed=in_+1.6*(vn(p*.22)-.5);vec3 a=mix(red,G(246,242,230)*(.95+.06*vn(p*.8)),ss(-.4,.4,ed));vec3 o=lit(a,n,.035,18.,.02);o*=1.-.28*ss(1.2,0.,-d)*step(S.y*.5,p.y);
 float i3;float sh=star(p-vec2(4.,9.),0.,i3);gl_FragColor=over(fin(o,cov(d)),drop(sh+1.,13.,.5));}`,

    card: PAPER(FOLD('.5,.5', '1.,.004', '1.1', '1.1') + FOLD('.93,.035', '1.,.9', '1.3', '.9') + `h+=5.*pow(max(0.,1.-length((S-p)/vec2(120.,90.))),2.);`,
      `{vec2 q=p-S*vec2(.78,.80);float a=length(q*vec2(1.,1.03)),R=34.;float g=(.35+.65*ss(.3,.62,vn(vec2(atan(q.y,q.x)*2.4,2.))));float c=(ss(3.2,.4,abs(a-R))*.55+.10*ss(R,R-3.,a)+.3*ss(1.3,0.,abs(a-R-1.5)))*g;t=mix(t,vec3(.80,.62,.40),c*.8);}t=mix(t,vec3(.95,.90,.80),.7*ss(.45,.75,fbm(p*.012+2.)));r*=1.-.05*ss(.45,.6,vn(p*.12))*ss(.55,.75,fbm(p*.03+15.));`, `.35+.5*u.y*u.x`),
    note: PAPER(`h+=.05*pow(max(0.,u.y-.3)/.7,3.)*min(S.y,240.);h+=3.*pow(max(0.,1.-length((vec2(S.x,S.y)-p)/80.)),2.);` + FOLD('.0,.62', '1.,.05', '.35', '3.'), `r*=1.-.12*ss(16.,0.,p.y);t=mix(t,vec3(1.,.95,.93),.5*fbm(p*.02));`, `.15+.95*u.y*u.y`),
    tag: PAPER(FOLD('.04,.9', '1.,-1.1', '1.2', '.8') + `h+=4.*pow(max(0.,1.-length((S-p)/60.)),2.);`, `t=mix(t,vec3(.97,.93,.84),ss(.4,.7,fbm(p*.02)));r*=1.-.08*scr(p,40.,.2,2.,.7);`, `.25+.35*u.x`),
    slip: PAPER(FOLD('.36,.0', '.12,1.', '.6', '1.4') + `h+=6.*pow(max(0.,1.-length((vec2(0,S.y)-p)/46.)),2.);`, `t=mix(t,vec3(.98,.95,.86),ss(.35,.7,fbm(p*.03)));`, `.3+.3*(1.-u.x)*u.y`),
    // laminated in a pouch: a clear rim past the paper, trapped air, and the ceiling lights
    pouch: `float H(vec2 p){float b=0.;vec2 i=floor(p/34.),f=p-(i+.2+.6*h2(i+2.))*34.;if(h1(i+4.)>.72)b=ss(5.,1.,length(f*vec2(1.,1.4)))*1.3;return rim(-rr(p,S*.5,S*.5+5.,8.),1.6)+b+1.2*vn(p*.05)-.8*exp(-pow(rr(p,S*.5,S*.5,2.)/1.,2.));}
void main(){vec2 p=vec2(gl_FragCoord.x,(S.y+2.*M)*D-gl_FragCoord.y)/D-M,u=p/S;float d=rr(p,S*.5,S*.5+5.,8.),q=rr(p,S*.5,S*.5,2.);vec3 n=N(p,.7);float g=u.x*.9+u.y*S.y/S.x*.7;float sh=ss(.10,.13,g)*ss(.34,.29,g)+.7*ss(.38,.40,g)*ss(.46,.44,g);
 float l=lit(vec3(1.),n,0.,1.,0.).r;float c=.5*clamp(l,.5,1.)+.10*sh+.5*lit(vec3(0.),n,.5,60.,.35).r;c-=.025*scr(p,26.,.3,3.,.5);
 float rimA=mix(.34,1.,cov(q));vec4 o=vec4(vec3(c*mix(1.5,1.,cov(q))),1.)*rimA*cov(d);gl_FragColor=over(o,drop(rr(p,S*.5+vec2(1.,3.),S*.5+5.,8.),5.,.42));}`,

    // the tube itself: ceiling lights bent by the glass, wipe marks, dust
    glass: `float H(vec2 p){return 0.;}void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D,u=p/S,c=u*2.-1.;float a=0.;
 float y=u.y-.050-.045*c.x*c.x;a+=.34*ss(.020,.004,abs(y))*ss(.10,.16,u.x)*ss(.66,.60,u.x);y=u.y-.112-.05*c.x*c.x;a+=.17*ss(.016,.004,abs(y))*ss(.14,.2,u.x)*ss(.61,.55,u.x);
 a+=.10*ss(.55,-.1,u.y+.35*u.x);float x=u.x-.955+.05*c.y*c.y;a+=.13*ss(.022,.006,abs(x))*ss(.2,.3,u.y)*ss(.62,.5,u.y)*(1.-.8*ss(.004,.001,abs(u.y-.4)));
 vec2 q=p-S*vec2(.3,1.25);float w=sin(length(q)*.55+2.*vn(p*.02))*.5+.5;a+=.030*w*ss(.42,.68,fbm(p*.012+5.));a+=.13*step(.965,vn(p*1.4))*vn(p*.4)+.05*ss(.94,1.,u.y)*fbm(p*.2);
 float e=c.x*c.x*c.y*c.y+.6*pow(max(abs(c.x),abs(c.y)),14.);float k=.55*clamp(e,0.,1.);a=clamp(a,0.,.6);gl_FragColor=vec4(vec3(a),a+k*(1.-a));}`,

    // black vinyl skirting along the floor, kicked daily
    skirt: `float H(vec2 p){return 5.*exp(-pow((p.y-5.)/4.,2.))+.4*vn(p*.5)+.15*vn(p*1.6)+1.2*vn(p*.02);}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;vec3 n=N(p,.8);n.y+=(p.y/S.y-.6)*.12;n=normalize(n);vec3 o=lit(G(33,29,27),n,.07,16.,.09);
 o=mix(o,G(120,108,92),.30*scr(p,110.,.05,.7,1.9)+.2*scr(p+20.,46.,.3,1.6,.9));o=mix(o,G(128,116,98),.5*ss(S.y-9.,S.y,p.y)*ss(.3,.7,fbm(p*vec2(.05,.2))));o=mix(o,G(150,140,124),.35*ss(4.,0.,p.y)*fbm(p*vec2(.1,.4)));gl_FragColor=fin(o,1.);}`,

    // small things used as CSS images
    tape: `float H(vec2 p){return .9*vn(p*vec2(.25,.08))+.5*vn(p*vec2(1.2,.2));}void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D;float z=abs(mod(p.y,3.)-1.5);float d=max(max(1.6-z*.9-p.x,p.x-S.x+1.6-z*.9),max(1.-p.y,p.y-S.y+1.));vec3 n=N(p,.7);
 float b=ss(.62,.72,vn(p*vec2(.3,.42)+8.));float k=.40+.12*b+.16*ss(1.4,0.,-d);vec3 c=lit(G(236,214,150),n,.35,30.,.5);c=mix(c,G(255,250,230),b*.4);gl_FragColor=fin(c,k*cov(d));}`,
    sheen: `float H(vec2 p){vec2 u=p/S;float h=.2*vn(p*1.4)+1.5*vn(p*.05);vec2 d=normalize(vec2(1.,A.x));vec2 q=p-S*vec2(A.y,A.z);float s=dot(q,vec2(-d.y,d.x))+vn(p*.1);h-=A.w*exp(-s*s/1.6);h+=5.*pow(max(0.,1.-length((S*vec2(1.,step(0.,A.x))-p)/34.)),2.);return h;}
void main(){vec2 p=vec2(gl_FragCoord.x,S.y*D-gl_FragCoord.y)/D,u=p/S;vec3 n=N(p,.7);float r=lit(vec3(1.),n,0.,1.,0.).r;float g=u.x*.8+u.y*.5;float c=r<1.?.5*pow(r,.6):.5+.3*(r-1.);c+=.09*ss(.18,.24,g)*ss(.50,.44,g)+.45*lit(vec3(0.),n,.35,40.,.3).r-.02;c-=.05*scr(p,30.,.4,3.,.6);gl_FragColor=vec4(vec3(c),1.);}`,
    ink: `float H(vec2 p){return 0.;}void main(){vec2 p=gl_FragCoord.xy/D;float a=.80+.42*fbm(p*.09);a-=.62*ss(.70,.80,vn(p*.5))*ss(.45,.7,vn(p*.08+5.));a-=.22*step(.84,vn(p*1.9));a=clamp(a,.25,1.);gl_FragColor=vec4(vec3(0.),a);}`,
    marker: `float H(vec2 p){return 0.;}void main(){vec2 p=gl_FragCoord.xy/D;vec2 t=mat2(.97,.24,-.24,.97)*p;float a=.84+.3*vn(t*vec2(.03,.7));a-=.38*ss(.66,.8,vn(t*vec2(.05,1.5)+9.))*ss(.4,.7,vn(p*.05));gl_FragColor=vec4(vec3(0.),clamp(a,.35,1.));}`,
    whorl: `float H(vec2 p){return 0.;}void main(){vec2 p=gl_FragCoord.xy/D-S*.5;float o=length(p/vec2(S.x*.43,S.y*.45));vec2 q=p+2.6*(vec2(vn(p*.13),vn(p*.13+30.))-.5);q.y=q.y>-2.?q.y*.8:q.y*.55;float r=sin(length(q)*3.0+.3*atan(q.y,q.x));float a=ss(-.25,.7,r)*ss(1.,.7,o)*(.35+.65*ss(.25,.6,vn(p*.22+Z)));a+=.22*ss(1.,.55,o);gl_FragColor=vec4(vec3(.93,.96,1.),1.)*a*.5;}`
  };

  // compiled all at once and checked only when needed, so the driver can work on them side by side
  const progs = {}, raw = {};
  function start(k) {
    if (raw[k]) return raw[k]; const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    const p = gl.createProgram(), f = sh(gl.FRAGMENT_SHADER, HEAD + FS[k]); gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, f); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); return raw[k] = [p, f];
  }
  function program(k) {
    if (progs[k]) return progs[k];
    const [p, f] = start(k); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(k + ': ' + (gl.isContextLost() ? 'context lost' : gl.getShaderInfoLog(f)));
    return progs[k] = { p, S: gl.getUniformLocation(p, 'S'), M: gl.getUniformLocation(p, 'M'), D: gl.getUniformLocation(p, 'D'), Z: gl.getUniformLocation(p, 'Z'), A: gl.getUniformLocation(p, 'A') };
  }
  // draws one material and copies it out to a plain canvas
  function draw(out, k, w, h, o = {}) {
    const m = o.m || 0; let d = o.d || Math.min(MAX === 1 ? 1 : w * h > 140000 ? 2 : 3, Math.max(1, devicePixelRatio || 1)); d = Math.min(d, 4000 / Math.max(w + 2 * m, h + 2 * m));
    const W = Math.max(1, Math.round((w + 2 * m) * d)), Hh = Math.max(1, Math.round((h + 2 * m) * d)), q = program(k);
    if (gc.width < W || gc.height < Hh) { gc.width = Math.max(gc.width, W); gc.height = Math.max(gc.height, Hh); }
    gl.viewport(0, 0, W, Hh); gl.useProgram(q.p); gl.uniform2f(q.S, w, h); gl.uniform1f(q.M, m); gl.uniform1f(q.D, d); gl.uniform1f(q.Z, o.z || 0); gl.uniform4f(q.A, ...(o.a || [0, 0, 0, 0]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    out.width = W; out.height = Hh; out.getContext('2d').drawImage(gc, 0, gc.height - Hh, W, Hh, 0, 0, W, Hh); return out;
  }
  const image = (k, w, h, o) => `url(${draw(document.createElement('canvas'), k, w, h, o).toDataURL(o && o.t || 'image/png', .9)})`;

  const jobs = new Map(), root = document.documentElement;
  const ro = window.ResizeObserver && new ResizeObserver(list => { for (const e of list) { const j = jobs.get(e.target); if (j) { clearTimeout(j.wait); j.wait = setTimeout(render, 90, e.target, j); } } });
  function render(el, j, w = el.offsetWidth, h = el.offsetHeight) {
    if (!w || !h || (j.w === w && j.h === h) || gl.isContextLost()) return; j.w = w; j.h = h; draw(j.c, j.k, w, h, j.o);
  }

  // m: how far the canvas reaches past the element (shadows, printed scales). top: laid over the print as hard light.
  const COATS = [['.tv', 'vinyl'], ['.bezel', 'bezel'], ['.glare', 'glass'], ['.panel', 'plate'], ['.dial', 'knob', { m: 13, a: [12, 0, 0, 0] }], ['.vol', 'knob', { m: 13, a: [20, 2.3, 0, 0], z: 5 }], ['.grill', 'grille'],
    ['.slot', 'steel', { m: 6, a: (i, w) => [w > 70 ? 15 : 11, 14, 0, 0] }], ['.power i', 'power', { m: 6 }], ['.shelf', 'shelf', { a: [.80, .90, 0, 0] }], ['.pad', 'pad'], ['.cross', 'cross', { m: 7 }],
    ['.ab i', 'well', { m: 12 }], ['.ab i b', 'cap', { m: 8, a: i => i ? [-2, 3, 4.5, 0] : [4, -2, 4.5, 0] }], ['.mids i', 'pill', { m: 5 }], ['.burst-box', 'burst', { m: 26, a: [4.5, 0, 0, 0] }],
    ['.record', 'board', { m: 18 }], ['footer', 'skirt'], ['.card', 'card', { m: 26, top: 1, a: [6, 0, 0, 0] }], ['.memo', 'note', { m: 30, top: 1, a: [1, 0, 0, 0] }], ['.price', 'tag', { m: 22, top: 1, a: [4, 0, 0, 0], z: 3 }],
    ['h1', 'slip', { m: 22, top: 1, a: [1, 0, 0, 0], z: 7 }], ['.notice', 'pouch', { m: 16, top: 1 }]];
  const PRINTS = [['--tape', 'tape', 58, 21, { d: 2 }], ['--ink', 'ink', 160, 160, { d: 2 }], ['--marker', 'marker', 260, 200, { d: 1.5 }], ['--sheen1', 'sheen', 150, 90, { d: 2, a: [.35, .7, .8, .8], t: 'image/jpeg' }],
    ['--sheen2', 'sheen', 150, 90, { d: 2, a: [-.8, .86, .2, .8], z: 9, t: 'image/jpeg' }], ['--label', 'sheen', 70, 22, { d: 2, a: [.2, 0, 0, 0], z: 4, t: 'image/jpeg' }]];

  // The shop is painted in the dark, a little at a time so the game stays playable, and then the lights come on.
  async function dress() {
    const lights = () => { if (root.classList.contains('night')) { root.classList.remove('night'); root.classList.add('dawn'); setTimeout(() => root.classList.remove('dawn'), 1300); } };
    if (!gl) { lights(); return false; }
    const rest = ms => new Promise(f => setTimeout(f, ms)), born = performance.now(); let last = born; const breathe = async () => { if (performance.now() - last > 12) { await rest(0); last = performance.now(); } };
    try {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gc.width = 1800; gc.height = 1500; const list = [];
      // measure in the finished layout; nothing is shown until everything is ready
      root.classList.add('real');
      for (const [sel, k, o = {}] of COATS) document.querySelectorAll(sel).forEach((el, i) => { const w = el.offsetWidth, c = document.createElement('canvas'), m = o.m || 0; c.className = o.top ? 'mat top' : 'mat'; c.setAttribute('aria-hidden', 'true'); c.style.cssText = `inset:${-m}px;width:calc(100% + ${2 * m}px);height:calc(100% + ${2 * m}px)`;
        list.push([el, { c, k, o: { ...o, z: (o.z || 0) + i * 13, a: typeof o.a === 'function' ? o.a(i, w) : o.a } }, w, el.offsetHeight]); });
      root.classList.remove('real');
      const side = gl.getExtension('KHR_parallel_shader_compile'); for (const k in FS) { start(k); await breathe(); }
      for (const k in FS) { if (side) while (!gl.getProgramParameter(start(k)[0], side.COMPLETION_STATUS_KHR) && !gl.isContextLost()) await rest(10); program(k); await breathe(); }
      const t0 = performance.now(), wall = image('wall', 560, 560, { a: [1, 0, 0, 0], t: 'image/jpeg' }); if (performance.now() - t0 > 200 && !/fine/.test(location.hash)) MAX = 1;
      const css = [['--wall', wall]]; for (const [n, ...a] of PRINTS) { await breathe(); css.push([n, image(...a)]); }
      for (const [el, j, w, h] of list) { await breathe(); render(el, j, w, h); }
      for (const [n, v] of css) root.style.setProperty(n, v);
      for (const [el, j] of list) { el.prepend(j.c); jobs.set(el, j); }
      root.classList.add('real'); if (ro) for (const [el] of list) ro.observe(el);
      took = Math.round(performance.now() - born); lights(); return true;
    } catch (e) { console.warn(e.message); root.classList.remove('real'); document.querySelectorAll('.mat').forEach(c => c.remove()); lights(); return false; }
  }
  return { dress, draw, image, get took() { return took; }, get on() { return root.classList.contains('real'); } };
})();
