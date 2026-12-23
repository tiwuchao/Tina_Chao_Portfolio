/* Touch the painting: the cursor wets the homepage watercolor, the paint smudges, then dries back.
   Self-contained. To remove it, delete this file and its <script> tag in index.html.
   For testing with people: index.html?v=a has the water, index.html?v=b does not. No ending means water on.
   The choice lasts until the tab closes, so it survives clicking into a case study and back. */
(() => {
  /* size: width of the wet trail in px; blur: how much the paint smudges, 1 is medium; dry: seconds */
  const set = window.waterSettings = { on: true, size: 26, blur: .55, dry: 2.5 };
  let v = new URLSearchParams(location.search).get('v');
  try { if (v === 'a' || v === 'b') sessionStorage.setItem('site-version', v); else v = sessionStorage.getItem('site-version'); } catch (e) {}
  if (v === 'b') set.on = false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

function water(hero, art, img) {
  if (!hero || !img) return;

  const VS = 'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 u;uniform sampler2D art,wet;uniform vec2 px,co,cs;uniform float amp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1+3.)*.28+n(p*4.3+9.)*.17;}
vec3 paint(vec2 c){vec4 t=texture2D(art,co+(c/px)*cs);return t.rgb+vec3(.961,.949,.925)*(1.-t.a);}
void main(){
  vec2 c=u*px;
  vec2 wob=(vec2(fb(c/46.+5.),fb(c/46.+31.))-.5)*58.+(vec2(n(c/9.),n(c/9.+20.))-.5)*7.;
  float w=texture2D(wet,u+wob/px).r;
  if(w<.004){gl_FragColor=vec4(0.);return;}
  float wn=w+(fb(c/34.)-.5)*.42*smoothstep(0.,.25,w);
  float k=smoothstep(.06,.6,wn);
  vec2 e=9./px;
  vec2 g=vec2(texture2D(wet,u+vec2(e.x,0.)).r-texture2D(wet,u-vec2(e.x,0.)).r,texture2D(wet,u+vec2(0.,e.y)).r-texture2D(wet,u-vec2(0.,e.y)).r);
  vec2 o=(vec2(fb(c/70.+11.),fb(c/70.+47.))-.5)*52.*k*amp-g*12.*k*amp;
  vec3 s=vec3(0.);
  for(int i=0;i<20;i++){float f=float(i),a=f*2.39996,r=sqrt((f+.5)/20.)*11.*k*amp;s+=paint(c+o+vec2(cos(a),sin(a))*r);}
  s/=20.;
  vec3 grain=paint(c)-.25*(paint(c+vec2(2.5,0.))+paint(c-vec2(2.5,0.))+paint(c+vec2(0.,2.5))+paint(c-vec2(0.,2.5)));
  float lum=dot(s,vec3(.3,.59,.11));
  s=mix(s,vec3(.97,.93,.86),(.05+.24*smoothstep(.08,.6,lum))*k*min(amp,1.5));
  s+=clamp(grain,-.12,.12)*.8*k;
  s=clamp(s,0.,1.);
  float ring=smoothstep(.05,.15,wn)*(1.-smoothstep(.15,.34,wn));
  s=pow(s,vec3(1.+.5*ring));
  s+=clamp(-(g.x+g.y),0.,1.)*.12*k;
  float al=smoothstep(.004,.08,w);
  gl_FragColor=vec4(clamp(s,0.,1.)*al,al);
}`;

  let gl, cv, U = {}, GW = 0, GH = 0, W, N, B, wide = 1, tall = 1;
  let running = false, last = 0, from = null;

  function fail() { if (cv) cv.remove(); gl = null; }

  function start() {
    cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    gl = cv.getContext('webgl', { alpha: true, antialias: false });
    if (!gl) return;
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return fail();
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    ['art', 'wet', 'px', 'co', 'cs', 'amp'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    [0, 1].forEach(i => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    });
    gl.activeTexture(gl.TEXTURE0);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); } catch (e) { return fail(); }
    /* the browser can swap in another cut of the painting when the window changes shape */
    img.addEventListener('load', () => {
      if (!gl) return;
      gl.activeTexture(gl.TEXTURE0); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); size();
    });
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);   // only the painting needs this; on the wetness map it would erase the water
    gl.uniform1i(U.art, 0); gl.uniform1i(U.wet, 1);
    cv.addEventListener('webglcontextlost', fail);
    art.appendChild(cv);
    new ResizeObserver(size).observe(art);
    size();
    hero.addEventListener('pointermove', move, { passive: true });
    hero.addEventListener('pointerleave', () => { from = null; });
  }

  /* line the wet paint up with the <img>, which is object-fit: cover at 50% 74% */
  function size() {
    if (!gl) return;
    wide = art.clientWidth || 1; tall = art.clientHeight || 1;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    cv.width = Math.round(wide * dpr); cv.height = Math.round(tall * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    const iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(wide / iw, tall / ih);
    const pos = getComputedStyle(img).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    const sw = wide / (iw * s), sh = tall / (ih * s);
    gl.uniform2f(U.px, wide, tall); gl.uniform2f(U.cs, sw, sh); gl.uniform2f(U.co, (1 - sw) * pos[0], (1 - sh) * pos[1]);
    GW = Math.max(2, Math.ceil(wide / 8)); GH = Math.max(2, Math.ceil(tall / 8));
    W = new Float32Array(GW * GH); N = new Float32Array(GW * GH); B = new Uint8Array(GW * GH);
    from = null; draw();
  }

  /* words, buttons and the polaroid stay dry */
  const onContent = e => !!e.target.closest('.hero-card, .polaroid, a, button');
  function spot(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * wide, (e.clientY - r.top) / r.height * tall]; }

  function wetAt(x, y, r, amt) {
    const cx = x / wide * GW, cy = y / tall * GH, rx = r / wide * GW, ry = r / tall * GH;
    for (let j = Math.max(0, Math.floor(cy - ry)); j <= Math.min(GH - 1, Math.ceil(cy + ry)); j++)
      for (let i = Math.max(0, Math.floor(cx - rx)); i <= Math.min(GW - 1, Math.ceil(cx + rx)); i++) {
        const q = Math.hypot((i + .5 - cx) / rx, (j + .5 - cy) / ry);
        if (q < 1) { const k = j * GW + i; W[k] += Math.min(1 - W[k], amt * (1 - q * q)); }
      }
  }
  function move(e) {
    if (!gl || !set.on || e.pointerType === 'touch') return;
    if (onContent(e)) { from = null; return; }
    const to = spot(e); if (!from) from = to;
    const dist = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const n = Math.max(1, Math.ceil(dist / 10));
    for (let i = 1; i <= n; i++) wetAt(from[0] + (to[0] - from[0]) * i / n, from[1] + (to[1] - from[1]) * i / n, set.size, .34);
    from = to; go();
  }

  function draw() {
    for (let i = 0; i < W.length; i++) B[i] = W[i] * 255;
    gl.uniform1f(U.amp, set.blur);
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, GW, GH, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, B);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function step(t) {
    if (!gl) { running = false; return; }
    const dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); last = t;
    const keep = Math.exp(-dt * 2.2 / set.dry), sub = dt * .27 / set.dry, sp = 1 - Math.pow(.78, dt * 60);
    let most = 0;
    for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
      const k = j * GW + i, v = W[k];
      const a = (W[i ? k - 1 : k] + W[i < GW - 1 ? k + 1 : k] + W[j ? k - GW : k] + W[j < GH - 1 ? k + GW : k]) * .25;
      const z = Math.max(0, (v + (a - v) * sp) * keep - sub);
      N[k] = z;
      if (z > most) most = z;
    }
    [W, N] = [N, W];
    draw();
    if (most > .002) requestAnimationFrame(step);
    else { W.fill(0); draw(); running = false; }
  }
  function go() { if (!running && gl) { running = true; last = performance.now(); requestAnimationFrame(step); } }

  if (img.complete && img.naturalWidth) start(); else img.addEventListener('load', start, { once: true });
}

  /* the painted places that take water */
  const heroArt = document.getElementById('heroArt');
  water(document.querySelector('.hero'), heroArt, heroArt && heroArt.querySelector('img'));
})();
