// Living portrait: a painted figure brought to life on the GPU.
// Breathing, head micro-motion, cloth in the wind, swinging earrings, blinking,
// glints on gold, a cotton weave, and an "unstitching" dissolve that reveals the painting.

const VS = `
attribute vec2 aPos; varying vec2 vUv;
void main(){ vUv = vec2(aPos.x*.5+.5, .5-aPos.y*.5); gl_Position = vec4(aPos,0.,1.); }`;

const FS = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex, uMap;
uniform float uTime, uReveal, uBlink, uWind, uAspect, uClipB, uClipL, uClipR, uBreath, uSway, uHead, uGlass;
uniform vec2 uNeck, uEyeR, uLook, uRes;
uniform vec4 uEyes, uEar1, uEar2, uHeart;
uniform float uHeartOn;
uniform vec3 uSkin, uThread;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=.5; } return v; }
vec2 rot(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(c*p.x-s*p.y, s*p.x+c*p.y); }

vec2 earring(vec2 src, vec4 b, float ph){
  if (b.z <= b.x) return src;
  float inside = step(b.x, src.x)*step(src.x, b.z)*step(b.y, src.y)*step(src.y, b.w);
  vec2 piv = vec2((b.x+b.z)*.5, b.y);
  float a = sin(uTime*2.1+ph)*.16 + sin(uTime*3.3+ph)*.05 + uLook.x*.25;
  vec2 l = (src-piv)*vec2(uAspect,1.);
  vec2 r = piv + rot(l, -a)/vec2(uAspect,1.);
  float w = inside*smoothstep(b.y, b.y+(b.w-b.y)*.25, src.y);
  return mix(src, r, w);
}

void lid(inout vec3 c, vec2 src, vec2 e){
  vec2 q = (src-e)/uEyeR; float r = length(q);
  if (r > 1.3 || uBlink < .02) return;
  float edge = -1.15 + 2.35*uBlink;
  float shape = smoothstep(1.3, .95, r);
  float cover = smoothstep(edge+.12, edge-.12, q.y)*shape;
  vec3 skin = uSkin*(.9 + .1*clamp(.5-q.y*.5,0.,1.));
  c = mix(c, skin, cover);
  float lash = smoothstep(.22, 0., abs(q.y-edge))*smoothstep(1.15,.7,r);
  c = mix(c, vec3(.13,.08,.07), lash*.85*smoothstep(.05,.3,uBlink));
}

void main(){
  vec2 uv = vUv;
  vec4 m = texture2D(uMap, uv);
  float t = uTime;

  // --- motion field (backward mapped) ---
  float br = (sin(t*1.25)*.5+.5)*uBreath;
  vec2 d = vec2(0.);
  d.y += -m.r*.0042*br;
  d.x += (uv.x-uNeck.x)*m.r*.014*br;

  // the head: slow looks around, small nods, and turns toward whoever he is looking at
  float ang = (sin(t*.41)*.010 + sin(t*.77+1.3)*.006 + sin(t*.23+.4)*.012)*uHead + uLook.x*.05;
  vec2 p = (uv-uNeck)*vec2(uAspect,1.);
  vec2 hd = (rot(p, ang)-p)/vec2(uAspect,1.);
  hd.y += uLook.y*.004 + (sin(t*.53)*.0016 + max(0., sin(t*.37))*sin(t*2.1)*.0012)*uHead;
  hd.x += sin(t*.29+2.)*.0022*uHead;
  d += m.b*hd;

  // the whole body shifts its weight from one foot to the other
  float bs = (sin(t*.47)*.0065 + sin(t*.29+1.)*.004)*uSway;
  vec2 pb = (uv-vec2(uNeck.x, 1.05))*vec2(uAspect,1.);
  d += ((rot(pb, bs)-pb)/vec2(uAspect,1.))*step(.001, m.r+m.b+m.g+texture2D(uTex,uv).a);
  d.y += -m.r*.0018*sin(t*.47*2.)*uSway;

  d.x += m.g*uWind*(sin(t*1.55+uv.y*8.)*.0075 + sin(t*2.6+uv.y*19.+uv.x*5.)*.003);
  d.y += m.g*uWind*sin(t*1.15+uv.x*6.)*.0025;

  vec2 src = uv-d;
  src = earring(src, uEar1, 0.);
  src = earring(src, uEar2, 1.7);

  vec4 c = texture2D(uTex, src);
  vec3 col = c.rgb;

  // the eyes travel with the head, so test the lids in source space
  lid(col, src, uEyes.xy);
  lid(col, src, uEyes.zw);

  // light slides across his glasses
  if (uGlass > 0.) {
    for (int i = 0; i < 2; i++) {
      vec2 e = i == 0 ? uEyes.xy : uEyes.zw;
      vec2 q = (src-e)/(uEyeR*vec2(1.9,2.3));
      float lens = smoothstep(1.05, .85, length(q));
      float s = mod(t*.22, 1.)*5.-1.5;
      float stripe = smoothstep(.22, 0., abs(q.x*.9+q.y*.55 - s)) + .5*smoothstep(.08, 0., abs(q.x*.9+q.y*.55 - s - .35));
      col += vec3(1.,.98,.92)*stripe*lens*.32*uGlass;
    }
  }
  // gold catches the light
  float g = texture2D(uMap, src).a;
  vec2 cell = floor(src*uRes/2.5);
  float sp = pow(max(0., sin(t*2.3 + hash(cell)*40.)), 28.)*g;
  col += vec3(1.,.9,.7)*sp*.85;
  col += vec3(1.,.85,.55)*g*.12*(sin(src.y*28.-t*1.4)*.5+.5);

  // printed on cotton
  vec2 px = src*uRes;
  float wv = (sin(px.x*2.2)*.5+.5)*(sin(px.y*2.2)*.5+.5);
  col *= .968 + .045*wv;
  col = mix(col, col*vec3(1.03,1.,.95), .6);

  // window clip (head is allowed to break the arch)
  float clip = smoothstep(uClipB+.002, uClipB-.002, uv.y)
             * smoothstep(uClipL-.003, uClipL+.003, uv.x)
             * smoothstep(uClipR+.003, uClipR-.003, uv.x);

  // last page: both of them held inside one heart, edges melting into the cloth
  if (uHeartOn > 0.) {
    vec2 q = vec2((uv.x-uHeart.x)/uHeart.z, (uHeart.y-uv.y)/uHeart.w);
    float f = pow(dot(q,q)-1., 3.) - q.x*q.x*q.y*q.y*q.y;
    float hm = smoothstep(.01, -.1, f);
    clip = mix(clip, hm, uHeartOn);
  }
  // unstitch-to-paint reveal
  float n = fbm(uv*vec2(uAspect,1.)*5.5 + 3.1);
  float thr = uReveal*1.3 - .15;
  float vis = smoothstep(n-.025, n+.025, thr);
  float edge = smoothstep(.045, 0., abs(thr-n))*(1.-step(.999, uReveal))*step(.001,uReveal);
  float a = c.a*clip*vis;
  col = mix(col, uThread, edge*.6);
  a = max(a, c.a*clip*edge);
  gl_FragColor = vec4(col*a, a);
}`;

export class LivingPortrait {
  constructor(canvas, img, map, meta, opt) {
    this.canvas = canvas; this.meta = meta; this.opt = opt;
    canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
    const gl = this.gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: false });
    if (!gl) { this.failed = true; return; }
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = this.pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr); gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'aPos'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = (im, unit) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); };
    tex(img, 0); tex(map, 1);
    this.u = {};
    ['uTex','uMap','uTime','uReveal','uBlink','uWind','uAspect','uClipB','uClipL','uClipR','uBreath','uSway','uHead','uGlass','uHeart','uHeartOn','uNeck','uEyeR','uLook','uRes','uEyes','uEar1','uEar2','uSkin','uThread']
      .forEach(n => this.u[n] = gl.getUniformLocation(pr, n));
    const u = this.u;
    gl.uniform1i(u.uTex, 0); gl.uniform1i(u.uMap, 1);
    gl.uniform1f(u.uAspect, meta.w / meta.h);
    gl.uniform2f(u.uRes, meta.w, meta.h);
    gl.uniform2f(u.uNeck, meta.neck[0], meta.neck[1]);
    gl.uniform2f(u.uEyeR, meta.eyeR[0], meta.eyeR[1]);
    gl.uniform4f(u.uEyes, meta.eyes[0][0], meta.eyes[0][1], meta.eyes[1][0], meta.eyes[1][1]);
    const e = meta.earrings; const z = [0, 0, 0, 0];
    gl.uniform4fv(u.uEar1, e[0] || z); gl.uniform4fv(u.uEar2, e[1] || z);
    gl.uniform3fv(u.uSkin, meta.skin);
    gl.uniform3fv(u.uThread, opt.thread);
    gl.uniform1f(u.uWind, opt.wind); gl.uniform1f(u.uBreath, opt.breath ?? 1);
    gl.uniform1f(u.uSway, opt.sway ?? .5); gl.uniform1f(u.uHead, opt.head ?? 1); gl.uniform1f(u.uGlass, opt.glass ?? 0);
    gl.uniform1f(u.uClipB, opt.clipB); gl.uniform1f(u.uClipL, opt.clipL); gl.uniform1f(u.uClipR, opt.clipR);
    gl.viewport(0, 0, canvas.width, canvas.height);
    this.blink = 0; this.nextBlink = 1.5 + Math.random() * 2; this.blinkT = -1;
    this.look = [0, 0];
  }
  setHeart(v) { if (!this.failed) this.gl.uniform4fv(this.u.uHeart, v); }
  render(time, reveal, look, heartOn = 0) {
    if (this.failed) return;
    const gl = this.gl, u = this.u;
    gl.uniform1f(u.uHeartOn, heartOn);
    // natural blinking: quick close, slower open, sometimes a double blink
    if (this.blinkT < 0 && time > this.nextBlink) this.blinkT = time;
    if (this.blinkT >= 0) {
      const k = (time - this.blinkT) / .19;
      this.blink = k < .4 ? k / .4 : k < 1 ? 1 - (k - .4) / .6 : 0;
      if (k >= 1) { this.blinkT = -1; this.nextBlink = time + (Math.random() < .18 ? .25 : 2.2 + Math.random() * 3.4); }
    }
    this.look[0] += (look[0] - this.look[0]) * .05; this.look[1] += (look[1] - this.look[1]) * .05;
    gl.uniform1f(u.uTime, time); gl.uniform1f(u.uReveal, reveal); gl.uniform1f(u.uBlink, this.blink);
    gl.uniform2f(u.uLook, this.look[0], this.look[1]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}
