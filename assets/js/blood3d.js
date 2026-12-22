/* ============================================================
   BNB — হিরো (হেডার) সেকশনে ৩টি 3D রক্তকণিকা
   - বড় স্ক্রিনে: শুধু হোমপেজের হেডারের ভেতরে, লেখার পেছনে। মোবাইলে (≤640px): সব পেজে মোট ৩টি (হেডারে ১, গ্যালারি↔রেকর্ডের মাঝে ১, "আমরা কারা"-র নিচের দিকে ১) — প্রতিটির নিজস্ব ক্যানভাস (মসৃণ স্ক্রল); ডেস্কটপের মতো — পর্দায় ঢুকলে পপ করে ওঠে, স্ক্রলে ভেসে ওপর-নিচে সরে ও দ্রুত ঘোরে, ট্যাপে ধুকপুক করে।
   - কোনো বাইরের লাইব্রেরি নেই (CSP মেনে): নিজস্ব ছোট WebGL ইঞ্জিন, উচ্চ মানের biconcave মডেল।
   - ধীরে ঘোরে, ভাসে; মাউস নাড়ালে ও স্ক্রল করলে হালকা সাড়া দেয়।
   - WebGL না থাকলে / "reduce motion" চাইলে নিজে থেকেই শান্ত বা বন্ধ হয়; সাইট আগের মতোই থাকে।
   বদলাতে চাইলে নিচের CONFIG দেখুন।
   ============================================================ */
(function () {
  'use strict';
  if (window.__bnbBlood3d) return;
  window.__bnbBlood3d = true;

  /* ---------------- CONFIG (এখানে বদলান) ---------------- */
  var CONFIG = {
    // x, y: হেডারের মাঝখান থেকে -1..1 (ঋণাত্মক = বামে/নিচে); size: ব্যাসার্ধ (হেডারের ছোট দিকের ভগ্নাংশ)
    cells: [
      { x: -0.80, y:  0.42, size: 0.165, depth: 12.0 },
      { x:  0.82, y: -0.02, size: 0.190, depth: 11.0 },
      { x: -0.66, y: -0.62, size: 0.135, depth: 13.0 }
    ],
    alpha: 0.96,          // স্বচ্ছতা (১ = নিরেট)
    spin: 1,              // ঘোরার গতি (০ = থামা)
    maxDpr: 1.25             // উচ্চ মান; ধীর মনে হলে 1.5 করুন (ধীর ডিভাইসে নিজে থেকেই কমে)
  };

  var reduce = false, coarse = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  try { coarse = window.matchMedia('(pointer: coarse)').matches; } catch (e) {}
  var lowEnd = coarse || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
               (navigator.deviceMemory && navigator.deviceMemory <= 4);

  var hero, canvas, gl, prog, mesh, loc = {}, running = false, rafId = 0, shown = false, started = false;
  var W = 1, H = 1, dpr = 1, dprCap = 0, slow = 0, inView = true, dirty = true;
  var cells = [], sScroll = 0, tpx = 0, tpy = 0, px = 0, py = 0, t0 = 0, lastT = 0, lastDraw = 0, vel = 0;
  var TAN = Math.tan(22.5 * Math.PI / 180); // fov 45°
  var proj = new Float32Array(16);
  var tA = 0, hits = [];
  var INTER = 'a,button,input,select,textarea,label,summary,[role=button],[role=tab],[role=dialog],[onclick]';
  function clampv(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function ob(a) { var b = a - 1; return 1 + 2.4 * b * b * b + 1.4 * b * b; }

  /* ---------------- shaders ---------------- */
  var PREC = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var VS =
    'attribute vec3 aPos;attribute vec3 aNrm;\n' +
    'uniform mat3 uRot;uniform vec3 uScale;uniform vec3 uPos;uniform mat4 uProj;\n' +
    'varying vec3 vN;varying vec3 vP;varying vec3 vL;\n' +
    'void main(){\n' +
    ' vec3 wp=uRot*(aPos*uScale)+uPos;\n' +
    ' vN=normalize(uRot*aNrm);vP=wp;vL=aPos;\n' +
    ' gl_Position=uProj*vec4(wp,1.);}';
  var FS = PREC +
    'varying vec3 vN;varying vec3 vP;varying vec3 vL;\n' +
    'uniform float uAlpha,uSeed;uniform vec3 uTone;\n' +
    'float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n' +
    'float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);\n' +
    ' return mix(mix(mix(h3(i),h3(i+vec3(1.,0.,0.)),f.x),mix(h3(i+vec3(0.,1.,0.)),h3(i+vec3(1.,1.,0.)),f.x),f.y),\n' +
    '  mix(mix(h3(i+vec3(0.,0.,1.)),h3(i+vec3(1.,0.,1.)),f.x),mix(h3(i+vec3(0.,1.,1.)),h3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}\n' +
    'void main(){\n' +
    ' vec3 N=normalize(vN);vec3 V=normalize(-vP);\n' +
    '' +
    ' vec3 L1=normalize(vec3(-.5,.8,.65));vec3 L2=normalize(vec3(.85,-.3,.4));\n' +
    ' float d1=dot(N,L1)*.5+.5;d1*=d1;\n' +
    ' float d2=max(dot(N,L2),0.);\n' +
    ' float ndv=max(dot(N,V),0.);\n' +
    ' float fres=pow(1.-ndv,3.);\n' +
    ' float sp=pow(max(dot(N,normalize(L1+V)),0.),70.);\n' +
    ' float sp2=pow(max(dot(N,normalize(L2+V)),0.),30.);\n' +
    ' float r=length(vL.xy);\n' +
    ' vec3 deep=vec3(.30,.01,.05)*uTone;vec3 mid=vec3(.72,.07,.14)*uTone;vec3 lite=vec3(.98,.40,.38);\n' +
    ' float thin=smoothstep(.55,.0,r);\n' +
    ' vec3 col=mix(deep,mid,d1);\n' +
    ' col=mix(col,lite,thin*.32+pow(d1,3.)*.22);\n' +
    ' col+=vec3(1.,.48,.44)*fres*.4+vec3(.9,.28,.32)*d2*.2;\n' +
    ' col+=vec3(1.,.95,.92)*sp*.85+vec3(1.)*sp2*.22;\n' +
    ' gl_FragColor=vec4(col*uAlpha,uAlpha);}';

  /* ---------------- tiny math ---------------- */
  function rodrigues(x, y, z, a) {
    var l = Math.sqrt(x * x + y * y + z * z) || 1; x /= l; y /= l; z /= l;
    var c = Math.cos(a), s = Math.sin(a), t = 1 - c;
    return [t * x * x + c, t * x * y + s * z, t * x * z - s * y,
            t * x * y - s * z, t * y * y + c, t * y * z + s * x,
            t * x * z + s * y, t * y * z - s * x, t * z * z + c];
  }
  function mul3(a, b) {
    var o = new Array(9);
    for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++)
      o[c * 3 + r] = a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2];
    return o;
  }

  /* ---------------- mesh: Evans–Fung biconcave disc ----------------
     z = k·cosα·(c0 + c2·s² + c4·s⁴), s = sinα — একটাই মসৃণ বন্ধ পৃষ্ঠ, নরমাল সূত্র থেকে সরাসরি */
  function buildRBC() {
    var NT = 64, NA = 44, C0 = .2072, C2 = 2.0026, C4 = -1.1228, K = .5;
    var pos = [], nrm = [], idx = [], j, i;
    for (j = 0; j <= NA; j++) {
      var al = j / NA * Math.PI, sa = Math.sin(al), ca = Math.cos(al), s2 = sa * sa;
      var g = C0 + C2 * s2 + C4 * s2 * s2;
      var dg = (2 * C2 * sa + 4 * C4 * sa * s2) * ca;
      var z = K * ca * g, za = K * (-sa * g + ca * dg);
      for (i = 0; i <= NT; i++) {
        var th = i / NT * Math.PI * 2, ct = Math.cos(th), st = Math.sin(th);
        pos.push(sa * ct, sa * st, z);
        var nx = -za * ct, ny = -za * st, nz = ca, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
        nrm.push(nx / l, ny / l, nz / l);
      }
    }
    for (j = 0; j < NA; j++) for (i = 0; i < NT; i++) {
      var a = j * (NT + 1) + i, b = a + NT + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
    // ত্রিভুজের ঘূর্ণন ঠিক করা (back-face culling এর জন্য)
    for (i = 0; i < idx.length; i += 3) {
      var p0 = idx[i] * 3, p1 = idx[i + 1] * 3, p2 = idx[i + 2] * 3;
      var ux = pos[p1] - pos[p0], uy = pos[p1 + 1] - pos[p0 + 1], uz = pos[p1 + 2] - pos[p0 + 2];
      var vx = pos[p2] - pos[p0], vy = pos[p2 + 1] - pos[p0 + 1], vz = pos[p2 + 2] - pos[p0 + 2];
      var d = (uy * vz - uz * vy) * (nrm[p0] + nrm[p1] + nrm[p2]) + (uz * vx - ux * vz) * (nrm[p0 + 1] + nrm[p1 + 1] + nrm[p2 + 1]) + (ux * vy - uy * vx) * (nrm[p0 + 2] + nrm[p1 + 2] + nrm[p2 + 2]);
      if (d < 0) { var t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
    }
    var inter = new Float32Array(pos.length * 2);
    for (var k = 0, n = pos.length / 3; k < n; k++)
      inter.set([pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2], nrm[k * 3], nrm[k * 3 + 1], nrm[k * 3 + 2]], k * 6);
    var vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, inter, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    return { vb: vb, ib: ib, count: idx.length };
  }

  /* ---------------- GL ---------------- */
  function sh(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  function initGL() {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    ['uRot', 'uScale', 'uPos', 'uProj', 'uAlpha', 'uSeed', 'uTone'].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
    loc.aPos = gl.getAttribLocation(prog, 'aPos'); loc.aNrm = gl.getAttribLocation(prog, 'aNrm');
    mesh = buildRBC();
  }

  function buildCells() {
    var seeds = [[.4, 1, .2, 1.1], [-.3, .5, 1, -.9], [.8, -.4, .6, .75]];
    cells = CONFIG.cells.map(function (c, i) {
      var s = seeds[i % 3];
      return {
        x: c.x, y: c.y, size: c.size, d: c.depth, idx: i, bAt: -9,
        ax: s, a0: i * 2.1, w: s[3] * .32 * CONFIG.spin, ws: s[3] * .0022,
        base: rodrigues(s[1], s[0], s[2], 1.0 + i), phase: i * 1.9, seed: i * 13.7,
        tone: [1 + i * .02, 1, 1]
      };
    });
  }

  function resize() {
    var r = hero.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    if (!dprCap) dprCap = CONFIG.maxDpr;
    dpr = Math.min(window.devicePixelRatio || 1, dprCap);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var aspect = W / H, f = 1 / TAN, n = .5, fa = 60;
    proj.fill(0);
    proj[0] = f / aspect; proj[5] = f; proj[10] = (fa + n) / (n - fa); proj[11] = -1; proj[14] = 2 * fa * n / (n - fa);
    dirty = true;
  }

  function frame(now) {
    rafId = 0;
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (document.hidden || !inView) return;
    if (document.documentElement.classList.contains('sheetLock')) return;
    var minDt = lowEnd ? 1000 / 40 : 1000 / 62;
    if (now - lastDraw < minDt - 1) return;
    var raw = now - (lastT || now); lastT = now; lastDraw = now;
    var dt = Math.min(.1, raw / 1000);
    if (raw > 0 && raw < 500) { // ধীর ডিভাইসে নিজে থেকে রেজোলিউশন কমায়
      slow = raw > 42 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 25 && dprCap > 1) { dprCap = dprCap > 1.5 ? 1.5 : (dprCap > 1.25 ? 1.25 : 1); slow = 0; resize(); }
    }
    var y = window.pageYOffset || 0, prev = sScroll;
    sScroll += (y - sScroll) * (1 - Math.exp(-dt * 9));
    if (Math.abs(y - sScroll) < .05) sScroll = y;
    vel = sScroll - prev;
    px += (tpx - px) * (1 - Math.exp(-dt * 3)); py += (tpy - py) * (1 - Math.exp(-dt * 3));
    if (reduce && !dirty && vel === 0) return;
    dirty = false;
    tA += dt * (reduce ? 0 : 1 + Math.min(2, Math.abs(vel) / Math.max(dt, .001) / 1100));
    draw(tA);
  }

  function draw(t) {
    var motion = reduce ? 0 : 1, aspect = W / H;
    var basis = Math.max(Math.min(W, H), 420);   // ফোনে খুব ছোট না হওয়ার জন্য
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
    gl.enableVertexAttribArray(loc.aPos); gl.enableVertexAttribArray(loc.aNrm);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(loc.aNrm, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(loc.uProj, false, proj);
    hits.length = 0;
    var order = cells.slice().sort(function (a, b) { return b.d - a.d; });
    for (var i = 0; i < order.length; i++) {
      var c = order[i];
      gl.clear(gl.DEPTH_BUFFER_BIT); // প্রতিটি কণিকা নিজের ভেতরে সঠিক ঢাকা পড়ে (dimple), কণিকাদের মধ্যে পেছন→সামনে
      var ang = c.a0 + t * c.w * motion + sScroll * c.ws * (motion ? 1 : .3);
      var R = mul3(rodrigues(c.ax[0], c.ax[1], c.ax[2], ang), c.base);
      var pop = motion ? Math.max(.001, ob(clampv((t - .12 * c.idx) / 1.1, 0, 1))) : 1;     // প্রথমবার ঢোকার সময় একে একে "পপ"
      var bt = t - c.bAt, bm = bt < 1.3 ? 1 + .26 * Math.sin(bt * 15) * Math.exp(-bt * 4.5) : 1; // ট্যাপে দোল
      var rad = c.size * basis * pop * bm * c.d * TAN / (H / 2);
      var sway = motion ? Math.sin(t * .35 + c.phase) * .035 : 0;
      var bob = motion ? Math.cos(t * .42 + c.phase) * .045 : 0;
      var nx = c.x + sway + px * .04 * motion;
      var ny = c.y + bob - py * .04 * motion + (sScroll / (H / 2)) * .28; // নিচে স্ক্রলে কণিকা ওপরে ওঠে
      hits.push(c.idx, nx * W / 2, ny * H / 2, c.size * basis * (pop > 1 ? 1 : pop));
      gl.uniformMatrix3fv(loc.uRot, false, R);
      gl.uniform3f(loc.uScale, rad, rad, rad);
      gl.uniform3f(loc.uPos, nx * aspect * c.d * TAN, ny * c.d * TAN, -c.d);
      gl.uniform1f(loc.uAlpha, CONFIG.alpha);
      gl.uniform1f(loc.uSeed, c.seed);
      gl.uniform3f(loc.uTone, c.tone[0], c.tone[1], c.tone[2]);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }
    gl.disableVertexAttribArray(loc.aPos); gl.disableVertexAttribArray(loc.aNrm);
    if (!started) { started = true; canvas.classList.add('on'); }
  }

  /* ---------------- lifecycle ---------------- */
  function start() { if (running) return; running = true; t0 = performance.now(); lastT = 0; rafId = requestAnimationFrame(frame); }
  function stop() { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = 0; }
  function fail() { stop(); if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas); }


  /* =================== মোবাইল পেজ-মোড ===================
     প্রতিটি কণিকার নিজস্ব ছোট ক্যানভাস (position:absolute, পেজের স্থানাঙ্কে) — ব্রাউজার নিজেই স্ক্রল করে, তাই কোনো লেগ/কাঁপুনি নেই।
     হেডারে ১ (ডানে, বড়) · গ্যালারি↔রেকর্ডের মাঝে ১ (বামে, ছোট) · "আমরা কারা"-র নিচের দিকে ১ (ডানে, মাঝারি)। সবই স্ক্রিনের ভেতরে। */
  var BASIS = 420, pctx = [], pwrap = null;
  function bindCtx(c) { canvas = c.canvas; gl = c.gl; prog = c.prog; mesh = c.mesh; loc = c.loc; }
  function makeCtx(i, size, side) {
    var cv = document.createElement('canvas');
    cv.className = 'pageBloodCanvas';
    cv.setAttribute('aria-hidden', 'true');
    var opts = { antialias: true, alpha: true, premultipliedAlpha: true, depth: true, powerPreference: 'default' };
    var g = null;
    try { g = cv.getContext('webgl', opts) || cv.getContext('experimental-webgl', opts); } catch (e) {}
    if (!g) return null;
    var c = { canvas: cv, gl: g, prog: null, mesh: null, loc: {}, S: 0, yAbs: 0, side: side, shown: false, vis: false, enter: 0, proj: new Float32Array(16) };
    gl = g; loc = {}; initGL(); c.prog = prog; c.mesh = mesh; c.loc = loc;
    var s = [[.4, 1, .2, 1.1], [-.3, .5, 1, -.9], [.8, -.4, .6, .75]][i];
    c.cell = { bAt: -9, size: size, d: [12, 11, 13][i], idx: i, ax: s, a0: Math.random() * 6, w: s[3] * .32 * CONFIG.spin, ws: s[3] * .0022,
               base: rodrigues(s[1], s[0], s[2], 1.0 + i), phase: Math.random() * 6, seed: i * 13.7, tone: [1 + i * .02, 1, 1] };
    c.S = Math.round(size * BASIS * 4.4);   // কণিকার ব্যাসার্ধ ×২.২ জায়গা (পপ, দোল ও স্ক্রল-সরণের জন্য)
    cv.style.width = c.S + 'px'; cv.style.height = c.S + 'px';
    return c;
  }
  function sizeCtx(c) {
    dpr = Math.min(window.devicePixelRatio || 1, dprCap || CONFIG.maxDpr);
    c.canvas.width = Math.round(c.S * dpr); c.canvas.height = Math.round(c.S * dpr);
    c.proj.fill(0);
    var f = 1 / TAN, n = .5, fa = 60;
    c.proj[0] = f; c.proj[5] = f; c.proj[10] = (fa + n) / (n - fa); c.proj[11] = -1; c.proj[14] = 2 * fa * n / (n - fa);
  }
  function placeCtx(c) {
    var r = c.cell.size * BASIS, gap = 8;
    c.canvas.style.top = Math.round(c.yAbs - c.S / 2) + 'px';
    var off = Math.round(gap + r - c.S / 2);               // কণিকার কিনারা স্ক্রিন থেকে ~৮px ভেতরে
    if (c.side < 0) { c.canvas.style.left = off + 'px'; c.canvas.style.right = 'auto'; }
    else { c.canvas.style.right = off + 'px'; c.canvas.style.left = 'auto'; }
  }
  function layoutPage() {
    var y0 = window.pageYOffset || 0, docH = Math.max(1, document.documentElement.scrollHeight);
    function rect(sel) { var el = document.querySelector(sel); if (!el) return null; var r = el.getBoundingClientRect(); return r.height > 60 ? { t: r.top + y0, b: r.top + y0 + r.height, h: r.height } : null; }
    var hero = rect('#top'), gal = rect('#gallerySection'), rec = rect('#recordsHomeSection'), about = rect('#aboutSection');
    var ys = [
      hero ? hero.t + hero.h * pctx[0].fy : 330 + pctx[0].fy * 120,
      gal && rec ? (gal.b + rec.t) / 2 : (gal ? gal.b : (rec ? rec.t : docH * .5)),
      about ? about.b - 150 : docH * .75
    ];
    for (var i = 0; i < pctx.length; i++) { pctx[i].yAbs = ys[i]; placeCtx(pctx[i]); }
    // হেডারের কণিকা হেডারের ভেতরে (ডেস্কটপের মতো) — লেখা ও বাটনের পেছনে, ব্যাকগ্রাউন্ডের সামনে
    var hEl = document.getElementById('top'), c0 = pctx[0];
    if (hero && hEl && c0) {
      if (c0.canvas.parentNode !== hEl) {
        var deco = hEl.querySelector('.heroDeco');
        if (deco && deco.nextSibling) hEl.insertBefore(c0.canvas, deco.nextSibling); else hEl.appendChild(c0.canvas);
        c0.canvas.classList.add('inHero');
      }
      c0.canvas.style.top = Math.round(c0.yAbs - hero.t - c0.S / 2) + 'px';
    } else if (c0 && c0.canvas.parentNode !== pwrap && pwrap) { c0.canvas.classList.remove('inHero'); pwrap.insertBefore(c0.canvas, pwrap.firstChild); }
    dirty = true;
  }
  function drawPageCell(c, t, rawY) {
    bindCtx(c);
    var cl = c.cell, motion = reduce ? 0 : 1;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
    gl.enableVertexAttribArray(loc.aPos); gl.enableVertexAttribArray(loc.aNrm);
    gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(loc.aNrm, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(loc.uProj, false, c.proj);
    var ang = cl.a0 + t * cl.w * motion + sScroll * cl.ws * (motion ? 1 : .3);
    var R = mul3(rodrigues(cl.ax[0], cl.ax[1], cl.ax[2], ang), cl.base);
    var pop = motion ? Math.max(.001, ob(clampv((t - c.enter) / 1.1, 0, 1))) : 1;                 // পর্দায় ঢোকার সময় "পপ"
    var bt = t - cl.bAt, bm = bt < 1.3 ? 1 + .26 * Math.sin(bt * 15) * Math.exp(-bt * 4.5) : 1;     // ট্যাপে দোল
    var rad = cl.size * BASIS * pop * bm * cl.d * TAN / (c.S / 2);
    var half = (window.innerHeight || 700) / 2;
    var par = clampv((c.yAbs - sScroll - half) / half, -1, 1) * .38 * motion;                       // স্ক্রলে ওপর-নিচে ভেসে সরে (ডেস্কটপের মতো)
    var nx = Math.sin(t * .35 + cl.phase) * .06 * motion, ny = Math.cos(t * .42 + cl.phase) * .07 * motion - par;
    gl.uniformMatrix3fv(loc.uRot, false, R);
    gl.uniform3f(loc.uScale, rad, rad, rad);
    gl.uniform3f(loc.uPos, nx * cl.d * TAN, ny * cl.d * TAN, -cl.d);
    gl.uniform1f(loc.uAlpha, CONFIG.alpha);
    gl.uniform1f(loc.uSeed, cl.seed);
    gl.uniform3f(loc.uTone, cl.tone[0], cl.tone[1], cl.tone[2]);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    gl.disableVertexAttribArray(loc.aPos); gl.disableVertexAttribArray(loc.aNrm);
    if (!c.shown) { c.shown = true; c.canvas.classList.add('on'); }
  }
  function framePage(now) {
    rafId = 0;
    if (!running) return;
    rafId = requestAnimationFrame(framePage);
    if (document.hidden) return;
    if (document.documentElement.classList.contains('sheetLock')) return;
    var minDt = lowEnd ? 1000 / 40 : 1000 / 62;
    if (now - lastDraw < minDt - 1) return;
    var raw = now - (lastT || now); lastT = now; lastDraw = now;
    var dt = Math.min(.1, raw / 1000);
    if (raw > 0 && raw < 500) { // ধীর ডিভাইসে নিজে থেকে রেজোলিউশন কমায়
      slow = raw > 42 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 25 && dprCap > 1) { dprCap = dprCap > 1.5 ? 1.5 : (dprCap > 1.25 ? 1.25 : 1); slow = 0; pctx.forEach(sizeCtx); }
    }
    var y = window.pageYOffset || 0, prev = sScroll;
    sScroll += (y - sScroll) * (1 - Math.exp(-dt * 9));
    if (Math.abs(y - sScroll) < .05) sScroll = y;
    vel = sScroll - prev;
    if (reduce && !dirty && vel === 0) return;
    dirty = false;
    tA += dt * (reduce ? 0 : 1 + Math.min(2, Math.abs(vel) / Math.max(dt, .001) / 1100));
    var vh = window.innerHeight || 700;
    for (var i = 0; i < pctx.length; i++) {
      var c = pctx[i], vy = c.yAbs - y;
      if (vy < -c.S || vy > vh + c.S) { c.vis = false; continue; }     // পর্দার বাইরে থাকলে আঁকা হয় না
      if (!c.vis) { c.vis = true; c.enter = tA; }
      drawPageCell(c, tA, y);
    }
  }
  function bootPage() {
    if (!dprCap) dprCap = CONFIG.maxDpr;
    pwrap = document.createElement('div');
    pwrap.id = 'bloodPage'; pwrap.setAttribute('aria-hidden', 'true');
    var specs = [[.150, 1, .52 + Math.random() * .04], [.088, -1, 0], [.118, 1, 0]];
    for (var i = 0; i < 3; i++) {
      var j = 1 + (Math.random() * .1 - .05);
      var c = makeCtx(i, specs[i][0] * j, specs[i][1]);
      if (!c) { for (var k = 0; k < pctx.length; k++) pctx[k].canvas.remove(); return fail2(); }
      c.fy = specs[i][2]; sizeCtx(c); pwrap.appendChild(c.canvas); pctx.push(c);
    }
    document.body.appendChild(pwrap);
    layoutPage();
    sScroll = window.pageYOffset || 0;
    var lt = 0, relayout = function () { cancelAnimationFrame(lt); lt = requestAnimationFrame(layoutPage); };
    if (window.ResizeObserver) { try { new ResizeObserver(relayout).observe(document.body); } catch (e) {} }
    window.addEventListener('resize', function () { relayout(); pctx.forEach(sizeCtx); dirty = true; }, { passive: true });
    window.addEventListener('orientationchange', relayout, { passive: true });
    window.addEventListener('load', relayout);
    window.addEventListener('scroll', function () { dirty = true; }, { passive: true });
    pctx.forEach(function (c) {
      c.canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); }, false);
      c.canvas.addEventListener('webglcontextrestored', function () { try { bindCtx(c); initGL(); c.prog = prog; c.mesh = mesh; c.loc = loc; sizeCtx(c); dirty = true; } catch (err) {} }, false);
    });
    // ট্যাপ করলে কণিকা ধুকপুক করে (বাটন/লিংকে ট্যাপ হলে নয়)
    var dn = null;
    document.addEventListener('pointerdown', function (e) { dn = { x: e.clientX, y: e.clientY, t: e.timeStamp, bad: !!(e.target.closest && e.target.closest(INTER)) }; }, { passive: true });
    document.addEventListener('pointerup', function (e) {
      var d = dn; dn = null;
      if (!d || d.bad || document.documentElement.classList.contains('sheetLock')) return;
      if (Math.abs(e.clientX - d.x) > 10 || Math.abs(e.clientY - d.y) > 10 || e.timeStamp - d.t > 700) return;
      for (var i = 0; i < pctx.length; i++) {
        var c = pctx[i], r = c.canvas.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), rr = c.cell.size * BASIS + 14;
        if (c.vis && dx * dx + dy * dy <= rr * rr) {
          c.cell.bAt = tA; dirty = true;
          try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) {}
          break;
        }
      }
    }, { passive: true });
    document.addEventListener('visibilitychange', function () { lastT = 0; });
    running = true; t0 = performance.now(); lastT = 0; rafId = requestAnimationFrame(framePage);
  }
  function fail2() { if (pwrap && pwrap.parentNode) pwrap.parentNode.removeChild(pwrap); running = false; }

  // স্ক্রিনের মাপ বদলে মোবাইল ↔ ডেস্কটপ হলে (যেমন ব্রাউজার রিসাইজ/ঘোরানো) সঠিক মোডে আনতে পেজ রিফ্রেশ
  (function () {
    var mq; try { mq = window.matchMedia('(max-width: 640px)'); } catch (e) { return; }
    var st = mq.matches, tm = 0;
    function flip() { clearTimeout(tm); tm = setTimeout(function () { if (mq.matches !== st) location.reload(); }, 400); }
    if (mq.addEventListener) mq.addEventListener('change', flip); else if (mq.addListener) mq.addListener(flip);
  })();

  function boot() {
    var small = false;
    try { small = window.matchMedia('(max-width: 640px)').matches; } catch (e) {}
    if (small) return; // mobile: no 3D cells
    hero = document.getElementById('top');
    if (!hero) return;
    canvas = document.createElement('canvas');
    canvas.className = 'heroBlood';
    canvas.setAttribute('aria-hidden', 'true');
    var opts = { antialias: true, alpha: true, premultipliedAlpha: true, depth: true, powerPreference: 'default' };
    try { gl = canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts); } catch (e) { gl = null; }
    if (!gl) return;
    try { initGL(); } catch (e) { if (window.console) console.warn('[blood3d]', e); return; }
    // ওভারলের (ছবির পর্দা) ঠিক পরে বসে — লেখা/বাটনের পেছনে, ব্যাকগ্রাউন্ড ছবির সামনে
    var deco = hero.querySelector('.heroDeco');
    if (deco && deco.nextSibling) hero.insertBefore(canvas, deco.nextSibling); else hero.appendChild(canvas);
    buildCells(); resize();
    sScroll = window.pageYOffset || 0;

    if (window.ResizeObserver) { try { new ResizeObserver(function () { resize(); }).observe(hero); } catch (e) {} }
    window.addEventListener('resize', function () { resize(); }, { passive: true });
    window.addEventListener('scroll', function () { dirty = true; }, { passive: true });
    if (window.IntersectionObserver) {
      new IntersectionObserver(function (es) { inView = es[0].isIntersecting; if (inView) dirty = true; }, { rootMargin: '80px' }).observe(hero);
    }
    if (!coarse) hero.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = hero.getBoundingClientRect();
      tpx = ((e.clientX - r.left) / r.width - .5) * 2; tpy = ((e.clientY - r.top) / r.height - .5) * 2;
    }, { passive: true });
    // ট্যাপ/হোভারে কণিকা একটু ধুকপুক করে (কোনো নাম দেখায় না)
    var dn = null;
    function pickCell(cx, cy, pad) {
      var r = hero.getBoundingClientRect(), lx = cx - (r.left + W / 2), ly = (r.top + H / 2) - cy, best = -1, bd = 1e12;
      for (var j = 0; j < hits.length; j += 4) {
        var dx = lx - hits[j + 1], dy = ly - hits[j + 2], rr = hits[j + 3] + pad, d = dx * dx + dy * dy;
        if (d <= rr * rr && d < bd) { bd = d; best = j; }
      }
      return best < 0 ? null : { i: hits[best], cx: r.left + W / 2 + hits[best + 1], cy: r.top + H / 2 - hits[best + 2], r: hits[best + 3] };
    }
    function bumpCell(i) { for (var k = 0; k < cells.length; k++) if (cells[k].idx === i) cells[k].bAt = tA; dirty = true; }
    hero.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      dn = { x: e.clientX, y: e.clientY, t: e.timeStamp, bad: !!(e.target.closest && e.target.closest(INTER)) };
    }, { passive: true });
    hero.addEventListener('pointerup', function (e) {
      var d = dn; dn = null;
      if (!d || d.bad || document.documentElement.classList.contains('sheetLock')) return;
      if (Math.abs(e.clientX - d.x) > 10 || Math.abs(e.clientY - d.y) > 10 || e.timeStamp - d.t > 700) return;
      var mouse = e.pointerType === 'mouse', h = pickCell(e.clientX, e.clientY, mouse ? 4 : 16);
      if (!h) return;
      bumpCell(h.i);
      if (!mouse) { try { if (navigator.vibrate) navigator.vibrate(8); } catch (x) {} }
    }, { passive: true });
    hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var h = (e.target.closest && e.target.closest(INTER)) ? null : pickCell(e.clientX, e.clientY, 4);
      if (h) { if (!hero._hov) bumpCell(h.i); hero._hov = true; }
      else hero._hov = false;
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { hero._hov = false; }, { passive: true });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); }, false);
    canvas.addEventListener('webglcontextrestored', function () { try { initGL(); resize(); start(); } catch (err) { fail(); } }, false);
    document.addEventListener('visibilitychange', function () { lastT = 0; });
    start();
  }

  function go() { try { boot(); } catch (e) { if (window.console) console.warn('[blood3d]', e); fail(); } }
  // পেজ লোড শেষ হওয়ার পর, ফাঁকা সময়ে শুরু — সাইটের নিজের লোডিং ধীর করে না
  function later() {
    if (window.requestIdleCallback) window.requestIdleCallback(go, { timeout: 1500 });
    else setTimeout(go, 200);
  }
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later);
})();
