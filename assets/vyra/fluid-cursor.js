
(() => {
const cv = document.getElementById('fluid');
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return cv.remove();
const config = { SIM_RESOLUTION:128, DYE_RESOLUTION:1024, DENSITY_DISSIPATION:0.984, VELOCITY_DISSIPATION:0.985, PRESSURE:0.8, PRESSURE_ITERATIONS:20, CURL:14, AMBIENT_NOISE:3.2, SPLAT_RADIUS:0.14, SPLAT_FORCE:6400, TRANSPARENCY:0.5 };
const params = { alpha:true, depth:false, stencil:false, antialias:false, premultipliedAlpha:true };
let gl = cv.getContext('webgl2', params); const gl2 = !!gl;
if (!gl2) gl = cv.getContext('webgl', params);
if (!gl) return cv.remove();
let linear, HALF;
if (gl2) { gl.getExtension('EXT_color_buffer_float'); linear = gl.getExtension('OES_texture_float_linear'); HALF = gl.HALF_FLOAT; }
else { const h = gl.getExtension('OES_texture_half_float'); if (!h) return cv.remove(); linear = gl.getExtension('OES_texture_half_float_linear'); HALF = h.HALF_FLOAT_OES; }
const fmt = (i, f) => gl2 ? [gl[i], gl[f]] : [gl.RGBA, gl.RGBA];
const RGBA = fmt('RGBA16F','RGBA'), RG = fmt('RG16F','RG'), R = fmt('R16F','RED');

const shader = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
const VS = shader(gl.VERTEX_SHADER, `precision highp float;attribute vec2 aPosition;varying vec2 vUv,vL,vR,vT,vB;uniform vec2 texelSize;
void main(){vUv=aPosition*.5+.5;vL=vUv-vec2(texelSize.x,0.);vR=vUv+vec2(texelSize.x,0.);vT=vUv+vec2(0.,texelSize.y);vB=vUv-vec2(0.,texelSize.y);gl_Position=vec4(aPosition,0.,1.);}`);
const HEAD = 'precision highp float;precision highp sampler2D;varying vec2 vUv,vL,vR,vT,vB;';
const NOISE = `float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 r=mat2(.8,-.6,.6,.8);for(int i=0;i<3;i++){v+=a*vnoise(p);p=r*p*2.03+vec2(17.1,31.7);a*=.5;}return v;}`;
function program(body) {
  const p = gl.createProgram(); gl.attachShader(p, VS); gl.attachShader(p, shader(gl.FRAGMENT_SHADER, HEAD + body)); gl.linkProgram(p);
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); }
  return { u, bind: () => gl.useProgram(p) };
}
const splatP = program(`uniform sampler2D uTarget;uniform float aspectRatio,radius,seed,highlight,speed,intensity,density;uniform vec3 color;uniform vec2 point,direction;${NOISE}
void main(){vec2 p=vUv-point;p.x*=aspectRatio;vec2 tangent=length(direction)>.0001?normalize(direction):vec2(1.,0.);vec2 normal=vec2(-tangent.y,tangent.x);float n=fbm(vUv*9.+vec2(seed*13.7,seed*29.3));float wave=sin(dot(p,tangent)*115.+seed)*(.0015+.003*speed);p+=normal*((n-.5)*(.008+.006*speed)+wave);p+=tangent*(.018*speed);vec2 axis=vec2(dot(p,tangent),dot(p,normal));float stretch=mix(.9,6.,speed);float width=mix(1.35,.28,speed);float d=axis.x*axis.x/(radius*stretch)+axis.y*axis.y/(radius*width);float plume=exp(-d/(.78+.22*n));if(highlight<.5){gl_FragColor=vec4(texture2D(uTarget,vUv).xyz+color*plume*intensity,1.);return;}float veil=exp(-d*.55)*smoothstep(.15,.95,n);float core=exp(-d*2.2);vec3 base=mix(vec3(.36,.055,.78),color,smoothstep(.08,.82,n));vec3 smoke=mix(base,vec3(.78,.58,1.),core*.52);vec3 s=smoke*(plume*(.55+.18*n)+veil*.055+core*.08)*density;gl_FragColor=vec4(texture2D(uTarget,vUv).xyz+s,1.);}`);
const advect = program(`uniform sampler2D uVelocity,uSource;uniform vec2 texelSize;uniform float dt,dissipation,time;${NOISE}
void main(){vec4 r=texture2D(uSource,vUv-dt*texture2D(uVelocity,vUv).xy*texelSize);float j=(vnoise(vUv*18.+time*.25)-.5)*.025;gl_FragColor=r*clamp(dissipation+j,.85,.996);}`);
const drift = program(`uniform sampler2D uVelocity;uniform float time,strength,dt;${NOISE}
void main(){float a=fbm(vUv*4.2+vec2(time*.07,-time*.05)),b=fbm(vUv*4.2+vec2(41.2-time*.06,12.8+time*.08));gl_FragColor=vec4(texture2D(uVelocity,vUv).xy+vec2(a-.5,b-.5)*strength*dt,0.,1.);}`);
const divP = program(`uniform sampler2D uVelocity;void main(){float L=texture2D(uVelocity,vL).x,R=texture2D(uVelocity,vR).x,T=texture2D(uVelocity,vT).y,B=texture2D(uVelocity,vB).y;vec2 C=texture2D(uVelocity,vUv).xy;
if(vL.x<0.)L=-C.x;if(vR.x>1.)R=-C.x;if(vT.y>1.)T=-C.y;if(vB.y<0.)B=-C.y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}`);
const curlP = program(`uniform sampler2D uVelocity;void main(){gl_FragColor=vec4(.5*(texture2D(uVelocity,vR).y-texture2D(uVelocity,vL).y-texture2D(uVelocity,vT).x+texture2D(uVelocity,vB).x),0.,0.,1.);}`);
const vort = program(`uniform sampler2D uVelocity,uCurl;uniform float curl,dt;void main(){float L=texture2D(uCurl,vL).x,R=texture2D(uCurl,vR).x,T=texture2D(uCurl,vT).x,B=texture2D(uCurl,vB).x,C=texture2D(uCurl,vUv).x;
vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+.0001;f*=curl*C;f.y*=-1.;gl_FragColor=vec4(texture2D(uVelocity,vUv).xy+f*dt,0.,1.);}`);
const press = program(`uniform sampler2D uPressure,uDivergence;void main(){gl_FragColor=vec4((texture2D(uPressure,vL).x+texture2D(uPressure,vR).x+texture2D(uPressure,vB).x+texture2D(uPressure,vT).x-texture2D(uDivergence,vUv).x)*.25,0.,0.,1.);}`);
const grad = program(`uniform sampler2D uPressure,uVelocity;void main(){gl_FragColor=vec4(texture2D(uVelocity,vUv).xy-vec2(texture2D(uPressure,vR).x-texture2D(uPressure,vL).x,texture2D(uPressure,vT).x-texture2D(uPressure,vB).x),0.,1.);}`);
const clearP = program(`uniform sampler2D uTexture;uniform float value;void main(){gl_FragColor=value*texture2D(uTexture,vUv);}`);
const show = program(`uniform sampler2D uTexture;uniform float uOpacity;void main(){vec3 c=texture2D(uTexture,vUv).rgb;float a=smoothstep(.008,.62,max(c.r,max(c.g,c.b)))*uOpacity;gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`);

gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,-1,1,1,1,1,-1]), gl.STATIC_DRAW);
gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.enableVertexAttribArray(0);
function blit(t) {
  gl.viewport(0, 0, t ? t.w : gl.drawingBufferWidth, t ? t.h : gl.drawingBufferHeight);
  gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null); gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
}
function target(w, h, [internal, format], filter) {
  gl.activeTexture(gl.TEXTURE0); const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, HALF, null);
  const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  gl.viewport(0, 0, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
  return { fbo, w, h, use: id => { gl.activeTexture(gl.TEXTURE0 + id); gl.bindTexture(gl.TEXTURE_2D, tex); return id; } };
}
const pair = (...a) => ({ read: target(...a), write: target(...a), swap() { [this.read, this.write] = [this.write, this.read]; } });
const size = r => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, long = Math.round(r * Math.max(w / h, h / w)); return w > h ? [long, r] : [r, long]; };
let dye, vel, div, curl, pres;
function resize() {
  const d = Math.min(devicePixelRatio || 1, 2), w = Math.floor(innerWidth * d), h = Math.floor(innerHeight * d);
  if (dye && cv.width === w && cv.height === h) return;
  cv.width = w; cv.height = h; gl.disable(gl.BLEND);
  const s = size(config.SIM_RESOLUTION), f = linear ? gl.LINEAR : gl.NEAREST;
  dye = pair(...size(config.DYE_RESOLUTION), RGBA, f); vel = pair(...s, RG, f);
  div = target(...s, R, gl.NEAREST); curl = target(...s, R, gl.NEAREST); pres = pair(...s, R, gl.NEAREST);
}

const PURPLE_SHADES = [
  '#5B16C9', '#862BFF', '#B77AFF', '#D6B5FF'
].map(hex => [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255));
function color() {
  const shade = PURPLE_SHADES[Math.floor(Math.random() * PURPLE_SHADES.length)];
  const gain = .55 + Math.random() * .4;
  return shade.map(channel => channel * gain);
}
const P = { x:0, y:0, emitX:0, emitY:0, dx:0, dy:0, moved:false, seen:false };
addEventListener('pointermove', e => {
  const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight, a = innerWidth / innerHeight;
  if (P.seen) {
    P.dx += (x - P.x) * Math.min(a, 1);
    P.dy += (y - P.y) / Math.max(a, 1);
    P.moved = true;
  } else {
    P.emitX = x; P.emitY = y;
  }
  P.x = x; P.y = y; P.seen = true;
});
function splat(x, y, dx, dy, c, scale, seed, speed, intensity, density) {
  splatP.bind(); const u = splatP.u;
  gl.uniform1i(u.uTarget, vel.read.use(0)); gl.uniform1f(u.aspectRatio, cv.width / cv.height);
  const magnitude = Math.hypot(dx, dy);
  gl.uniform2f(u.point, x, y); gl.uniform2f(u.direction, magnitude > .0001 ? dx / magnitude : 1, magnitude > .0001 ? dy / magnitude : 0);
  gl.uniform1f(u.speed, speed); gl.uniform1f(u.intensity, intensity); gl.uniform1f(u.density, density); gl.uniform3f(u.color, dx, dy, 0);
  gl.uniform1f(u.highlight, 0);
  gl.uniform1f(u.radius, config.SPLAT_RADIUS * scale / 100); gl.uniform1f(u.seed, seed);
  blit(vel.write); vel.swap();
  gl.uniform1i(u.uTarget, dye.read.use(0)); gl.uniform3f(u.color, ...c); gl.uniform1f(u.highlight, 1); blit(dye.write); dye.swap();
}
function use(p) { p.bind(); if (p.u.texelSize) gl.uniform2f(p.u.texelSize, 1 / vel.read.w, 1 / vel.read.h); return p.u; }
function step(dt, t) {
  gl.disable(gl.BLEND);
  let u = use(drift); gl.uniform1i(u.uVelocity, vel.read.use(0)); gl.uniform1f(u.time, t); gl.uniform1f(u.strength, config.AMBIENT_NOISE); gl.uniform1f(u.dt, dt); blit(vel.write); vel.swap();
  u = use(curlP); gl.uniform1i(u.uVelocity, vel.read.use(0)); blit(curl);
  u = use(vort); gl.uniform1i(u.uVelocity, vel.read.use(0)); gl.uniform1i(u.uCurl, curl.use(1)); gl.uniform1f(u.curl, config.CURL * (.85 + Math.random() * .3)); gl.uniform1f(u.dt, dt); blit(vel.write); vel.swap();
  u = use(divP); gl.uniform1i(u.uVelocity, vel.read.use(0)); blit(div);
  u = use(clearP); gl.uniform1i(u.uTexture, pres.read.use(0)); gl.uniform1f(u.value, config.PRESSURE); blit(pres.write); pres.swap();
  u = use(press); gl.uniform1i(u.uDivergence, div.use(0));
  for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) { gl.uniform1i(u.uPressure, pres.read.use(1)); blit(pres.write); pres.swap(); }
  u = use(grad); gl.uniform1i(u.uPressure, pres.read.use(0)); gl.uniform1i(u.uVelocity, vel.read.use(1)); blit(vel.write); vel.swap();
  u = use(advect); gl.uniform1i(u.uVelocity, vel.read.use(0)); gl.uniform1i(u.uSource, vel.read.use(0)); gl.uniform1f(u.dt, dt); gl.uniform1f(u.dissipation, config.VELOCITY_DISSIPATION); gl.uniform1f(u.time, t); blit(vel.write); vel.swap();
  gl.uniform1i(u.uVelocity, vel.read.use(0)); gl.uniform1i(u.uSource, dye.read.use(1)); gl.uniform1f(u.dissipation, config.DENSITY_DISSIPATION); blit(dye.write); dye.swap();
}
const start = performance.now(); let last = start;
let rafId = 0;
function update(now) {
  rafId = requestAnimationFrame(update); resize();
  const dt = Math.max(0, Math.min((now - last) / 1000, .016666)); last = now;
  if (P.moved) {
    const dx = P.dx, dy = P.dy, distance = Math.hypot(dx, dy);
    const travelX = P.x - P.emitX, travelY = P.y - P.emitY;
    const travel = Math.hypot(travelX, travelY);
    P.dx = 0; P.dy = 0; P.moved = false;
    if (distance > .0001) {
      const speed = Math.min(1, distance * 36);
      const steps = Math.max(1, Math.min(4, Math.ceil(travel / .009)));
      const force = config.SPLAT_FORCE * (.7 + speed * .55);
      const radius = 1.32 - speed * .58;
      const c = color();
      const velocityScale = Math.min(1, .035 / distance);
      for (let i = 1; i <= steps; i++) {
        const progress = i / steps;
        const x = P.emitX + travelX * progress;
        const y = P.emitY + travelY * progress;
        splat(x, y, dx * velocityScale * force, dy * velocityScale * force, c, radius, Math.random() * 100, speed, 1 / steps, .72);
      }
      P.emitX = P.x; P.emitY = P.y;
    }
  }
  step(dt, (now - start) / 1000);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  show.bind(); gl.uniform1i(show.u.uTexture, dye.read.use(0)); gl.uniform1f(show.u.uOpacity, config.TRANSPARENCY); blit(null);
}
requestAnimationFrame(update);
})();

