// The television: takes the 224x168 picture and shows it through a tired tube.
function makeCRT(view, src) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const s = { power: 1, snow: 0, jolt: 0 };
  let gl = null; try { gl = view.getContext('webgl', { antialias: false, alpha: false, preserveDrawingBuffer: false }); } catch (e) {}
  const fit = () => { const r = view.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1), w = Math.max(224, Math.round(r.width * d)), h = Math.max(168, Math.round(r.height * d)); if (view.width !== w || view.height !== h) { view.width = w; view.height = h; } };
  const watchSize = new ResizeObserver(fit); watchSize.observe(view); fit();
  if (!gl) {
    const g = view.getContext('2d');
    s.draw = () => { g.imageSmoothingEnabled = false; g.fillStyle = '#000'; g.fillRect(0, 0, view.width, view.height); const h = view.height * s.power; g.drawImage(src, 0, (view.height - h) / 2, view.width, h); };
    return s;
  }
  const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r;uniform float now,power,snow,jolt,calm;
const vec2 N=vec2(224.,168.);
float rnd(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 tap(vec2 p){vec2 q=p*N;return texture2D(t,(floor(q)+.5+clamp((fract(q)-.5)*max(r/N,1.),-.5,.5))/N).rgb;}
void main(){
 vec2 c=v*2.-1.;c*=1.+vec2(.022,.03)*(c.yx*c.yx);vec2 p=c*.5+.5;
 float on=1.;
 if(power<1.){float h=max(smoothstep(.25,1.,power),.006),w=max(smoothstep(0.,.25,power),.0);p.y=(p.y-.5)/h+.5;p.x=(p.x-.5)/max(w,.001)+.5;on=step(.001,power);}
 float inb=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.)*on;
 p.x+=jolt*(sin(p.y*30.+now*50.)*.02+(rnd(vec2(floor(p.y*42.),floor(now*24.)))-.5)*.1);
 p.y=mix(p.y,fract(p.y+jolt*.35),step(.02,jolt));
 float e=.24/N.x;vec3 col=vec3(tap(p+vec2(e,0.)).r,tap(p).g,tap(p-vec2(e,0.)).b);
 vec3 gw=vec3(0.);
 for(int i=0;i<8;i++){float a=float(i)*.7854;vec2 d=vec2(cos(a),sin(a))/N;gw+=texture2D(t,p+d*2.2).rgb+texture2D(t,p+d*4.6).rgb*.6;}
 gw/=12.8;col=col*1.07+gw*gw*.34;
 float rows=r.y/N.y,scan=.5+.5*cos(6.2832*(p.y*N.y-.5));
 col*=mix(1.,.76+.32*scan,clamp((rows-1.8)*.8,0.,1.));
 float m=mod(gl_FragCoord.x,3.);col*=1.-.07*vec3(step(1.,m),1.-step(1.,m)*step(m,1.99),1.-step(2.,m));
 float n=rnd(floor(v*N*vec2(.7,1.))+floor(now*30.)*(1.-calm));
 col+=(n-.5)*.045*(1.-calm);
 col=mix(col,vec3(n*n*1.1),snow);
 col+=(1.-calm)*.018*sin(p.y*5.+now*2.2);
 col=mix(col,vec3(1.),(1.-smoothstep(.0,.95,power))*.9);
 float vg=p.x*p.y*(1.-p.x)*(1.-p.y);col*=mix(.55,1.06,pow(clamp(vg*16.,0.,1.),.24));
 gl_FragColor=vec4(col*inb+vec3(.018,.02,.022),1.);}`;
  const sh = (type, code) => { const o = gl.createShader(type); gl.shaderSource(o, code); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const u = {}; for (const k of ['r', 'now', 'power', 'snow', 'jolt', 'calm']) u[k] = gl.getUniformLocation(pr, k);
  s.draw = now => {
    gl.viewport(0, 0, view.width, view.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
    gl.uniform2f(u.r, view.width, view.height); gl.uniform1f(u.now, now % 100); gl.uniform1f(u.power, s.power);
    gl.uniform1f(u.snow, s.snow); gl.uniform1f(u.jolt, calm ? s.jolt * .15 : s.jolt); gl.uniform1f(u.calm, calm ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  return s;
}
