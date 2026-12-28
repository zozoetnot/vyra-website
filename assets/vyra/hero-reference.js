
(() => {
  const hero = document.querySelector('.vh');
  if (!hero) return;
  // A travelling bright arc and particle on each ring
  hero.querySelectorAll('.orbit ellipse').forEach((ring, i) => {
    for (const name of ['arc', 'dot']) {
      const copy = ring.cloneNode();
      copy.setAttribute('class', name);
      copy.style.animationDelay = `${-i * 3.7}s`;
      // inline styles beat the base ellipse rule
      Object.assign(copy.style, name === 'arc' ? { stroke: '#b98aff', strokeWidth: 1.6 } : { stroke: '#f0e5ff', strokeWidth: 6 });
      ring.after(copy);
    }
  });

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = hero.querySelector('.vh-stars'), ctx = canvas.getContext('2d');
  let w, h, stars, frame = 0, visible = true;
  let seed = 7; // seeded, so the star field is the same on every load
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed = 7;
    stars = Array.from({ length: w < 760 ? 28 : 70 }, () => ({
      x: rand(), y: rand(), r: .5 + rand() * 1.4, a: .2 + rand() * .55,
      p: rand() * 6.28, s: 6.28 / (10 + rand() * 20)
    }));
    draw(0);
  }
  function draw(ms) {
    const t = ms / 1000;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      ctx.globalAlpha = s.a * (.75 + .25 * Math.sin(t * s.s * 3 + s.p));
      ctx.fillStyle = s.r > 1.4 ? '#b47cff' : '#e8ddff';
      ctx.beginPath();
      ctx.arc(s.x * w + Math.sin(t * s.s + s.p) * 14, s.y * h + Math.cos(t * s.s + s.p) * 10, s.r, 0, 6.29);
      ctx.fill();
    }
  }
  const loop = ms => { draw(ms); frame = requestAnimationFrame(loop); };
  function sync() {
    const run = visible && !document.hidden;
    hero.classList.toggle('paused', !run);
    cancelAnimationFrame(frame);
    if (run && !still.matches) frame = requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(hero);
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', sync);
  new ResizeObserver(resize).observe(canvas);
  // Layers shift by different amounts as the pointer moves
  addEventListener('pointermove', e => {
    if (still.matches || !visible || e.pointerType !== 'mouse') return;
    hero.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3));
    hero.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3));
  }, { passive: true });
  addEventListener('scroll', () => {
    if (!still.matches && visible) hero.style.setProperty('--py', `${Math.min(scrollY * .12, 60)}px`);
  }, { passive: true });
})();



const FRAG = "precision highp float;\nuniform sampler2D P,S,O;uniform vec2 res,m;uniform float t,fx;\nconst vec2 I=vec2(1672.,941.),C=vec2(1121.2,2740.6);const float R=2040.4;\nfloat h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\nfloat n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}\nfloat fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}\nvec3 tx(sampler2D s,vec2 p){return texture2D(s,p/I).rgb;}\n// two offset phases cross-fade, so the flow never visibly restarts\nvec3 flow(vec2 p,vec2 v,float T){float a=fract(t/T),b=fract(t/T+.5);return mix(tx(P,p-v*(a-.5)),tx(P,p-v*(b-.5)),abs(2.*a-1.));}\nvoid main(){\n vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);\n float k=max(res.x/I.x,res.y/I.y)*1.04;\n vec2 p=(f-vec2((res.x-I.x*k)*fx,res.y-I.y*k*.985))/k+m*14.;\n float d=length(p-C)-R;vec3 c;\n if(d>0.){\n  vec2 q=p/260.;\n  vec2 w=vec2(fbm(q+vec2(t*.025,0)),fbm(q+vec2(5.2,t*.02)))-.5;\n  vec2 v=(w*120.+vec2(34,-12))*smoothstep(0.,70.,d);\n  c=flow(p+w*18.,v,16.);\n  float gas=smoothstep(.04,.5,c.b);\n  float wisp=fbm(q*1.7+w*2.5-vec2(t*.045,t*.012));\n  c*=1.+(wisp-.48)*1.1*gas;\n  c+=vec3(.22,.07,.5)*pow(wisp,3.)*(gas*.7+.06)*smoothstep(380.,900.,p.x);\n  vec3 s=tx(S,p);\n  float tw=.75+.45*sin(t*(.6+h(floor(p/14.))*1.8)+h(floor(p/14.)+3.)*6.28);\n  c+=s*tw;\n }else{\n  vec2 dir=normalize(p-C),tg=vec2(-dir.y,dir.x);\n  float depth=smoothstep(2.,45.,-d);\n  c=flow(p,tg*70.*depth,18.);\n  c*=1.+(fbm(p/90.-vec2(t*.09,0))-.5)*.5*depth;\n }\n float ang=atan(p.x-C.x,C.y-p.y);\n float sweep=exp(-pow((ang-sin(t*.11)*.35)*9.,2.));\n c+=vec3(.45,.2,.95)*exp(-abs(d)/16.)*(.08+.05*sin(t*.8)+.28*sweep);\n {vec2 b=vec2(sin(t*.17+0.)*7.,cos(t*.23+0.)*6.);vec2 e=p-b-vec2(1537.,546.);float a=1.-smoothstep(32.*.85,32.*1.25,length(e));if(a>0.)c=mix(c,tx(O,p-b),a);}\n{vec2 b=vec2(sin(t*.17+1.)*7.,cos(t*.23+2.)*6.);vec2 e=p-b-vec2(1399.,625.);float a=1.-smoothstep(18.*.85,18.*1.25,length(e));if(a>0.)c=mix(c,tx(O,p-b),a);}\n{vec2 b=vec2(sin(t*.17+2.)*7.,cos(t*.23+4.)*6.);vec2 e=p-b-vec2(1628.,618.);float a=1.-smoothstep(24.*.85,24.*1.25,length(e));if(a>0.)c=mix(c,tx(O,p-b),a);}\n{vec2 b=vec2(sin(t*.17+3.)*7.,cos(t*.23+6.)*6.);vec2 e=p-b-vec2(750.,636.);float a=1.-smoothstep(22.*.85,22.*1.25,length(e));if(a>0.)c=mix(c,tx(O,p-b),a);}\n{vec2 b=vec2(sin(t*.17+4.)*7.,cos(t*.23+8.)*6.);vec2 e=p-b-vec2(1538.,677.);float a=1.-smoothstep(13.*.85,13.*1.25,length(e));if(a>0.)c=mix(c,tx(O,p-b),a);}\n{vec2 b=vec2(sin(t*.17+5.)*7.,cos(t*.23+10.)*6.);vec2 e=p-b-vec2(1120.,654.);float a=1.-smoothstep(11.*.85,11.*1.25,length(e));if(a>0.)c=mix(c,tx(O,p-b),a);}\n{vec2 b=vec2(sin(t*.17+6.)*7.,cos(t*.23+12.)*6.);vec2 e=p-b-vec2(783.,681.);float a=1.-smoothstep(13.*.85,13.*1.25,length(e));if(a>0.)c=mix(c,tx(O,p-b),a);}\n\n float u=f.x/res.x;\n c*=mix(fx>.6?.55:.2,1.,smoothstep(.05,.75,u));\n gl_FragColor=vec4(c,1);\n}", TEX = {"P": "assets/vyra/hero-fluid-p.webp", "S": "assets/vyra/hero-fluid-s.webp", "O": "assets/vyra/hero-fluid-o.webp"};
(() => {
  const hero = document.querySelector('.vh'), cv = hero.querySelector('.vh-live');
  const gl = cv.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
  if (!gl) return; // the still image stays as the fallback
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s)); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return; gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), still = matchMedia('(prefers-reduced-motion: reduce)');
  let ready = 0, visible = true, last = 0, clock = 0;
  ['P','S','O'].forEach((name, i) => { const img = new Image(); img.onload = () => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    gl.uniform1i(U(name), i); if (++ready === 3) cv.classList.add('on');
  }; img.src = TEX[name]; });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(hero);
  function frame(ms) {
    requestAnimationFrame(frame);
    if (ms - last < 32 || !visible || ready < 3) return; // about 30 fps
    if (!still.matches) clock += Math.min(ms - last, 100) / 1000;
    last = ms;
    const scale = Math.min(devicePixelRatio || 1, 1.25), w = cv.clientWidth * scale | 0, h = cv.clientHeight * scale | 0;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(U('res'), w, h); gl.uniform1f(U('t'), clock); gl.uniform1f(U('fx'), w < h ? .68 : .5);
    gl.uniform2f(U('m'), +hero.style.getPropertyValue('--mx') || 0, +hero.style.getPropertyValue('--my') || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  requestAnimationFrame(frame);
})();



(() => {
  const box = document.querySelector('.vh-core'), rocks = [...box.querySelectorAll('.roid')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const tilt = -9 * Math.PI / 180;
  let last = 0, angle = 2.7; // one rock starts lower left, the other upper right
  function place(ms) {
    requestAnimationFrame(place);
    if (!still.matches) angle += Math.min(ms - last, 100) / 1000 * (Math.PI * 2 / 40);
    last = ms;
    const W = box.clientWidth, H = box.clientHeight;
    rocks.forEach((r, i) => {
      const a = angle + i * Math.PI, x = Math.cos(a) * W * .42, y = Math.sin(a) * H * .25;
      const half = r.querySelector('p').offsetWidth / 2;
      const px = Math.max(half, Math.min(W - half, W / 2 + x * Math.cos(tilt) - y * Math.sin(tilt)));
      r.style.transform = `translate(${px}px, ${H / 2 + x * Math.sin(tilt) + y * Math.cos(tilt)}px)`;
      const front = Math.sin(a) > 0;
      r.style.zIndex = front ? 3 : 2;
      r.style.opacity = front ? '1' : '.78';
      r.querySelector('svg').style.scale = .85 + .25 * Math.sin(a);
    });
  }
  requestAnimationFrame(place);
})();

