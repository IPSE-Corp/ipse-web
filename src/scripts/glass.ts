/* A single full-screen pass: city photograph, refracting glass logo, travelling light. */
import gsap from 'gsap';
import logo from '../data/logo.json';

const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uBg, uField, uRails;
uniform vec2 uRes, uBgSize, uFieldSize, uLight, uPan;
uniform vec3 uCam;
uniform float uTime, uReveal, uK, uPad, uNight, uZoom, uShift;
out vec4 o;

vec2 cover(vec2 f){
  float s = max(uRes.x / uBgSize.x, uRes.y / uBgSize.y) * uZoom;
  return (f - uRes * .5) / (s * uBgSize) + vec2(.5 + uShift, .5) + uPan;
}
vec2 fuv(vec2 p){ return (p * uK + uPad) / uFieldSize; }
float shape(vec2 p){
  vec2 t = fuv(p);
  /* the head is always there; the rails grow with uReveal */
  return max(texture(uField, t).r, min(texture(uRails, t).r, (uReveal - p.x) * uK));
}
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main(){
  vec2 f = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = (f - uRes * .5) / uCam.z + uCam.xy;
  float toPx = uCam.z / uK;
  vec4 fd = texture(uField, fuv(p));
  float d = shape(p);
  float px = d * toPx;
  float a = smoothstep(-.75, .75, px);

  /* the city */
  vec3 bg = texture(uBg, cover(f)).rgb;
  float ds = shape(p + vec2(-16., -26.));
  float shadow = smoothstep(-30., 8., ds) * .42;
  bg *= 1. - shadow * (1. - a);
  vec3 col = bg;

  if (px > -1.) {
    float e = 1.3 / uK;
    vec2 g = vec2(shape(p + vec2(e, 0.)) - shape(p - vec2(e, 0.)), shape(p + vec2(0., e)) - shape(p - vec2(0., e))) / (2. * e * uK);
    float t = clamp(d / 11., 0., 1.);
    float slope = pow(1. - t, 1.7);
    vec2 n = -g * slope;
    float m = smoothstep(.3, .7, fd.a);

    /* refraction, with a little dispersion at the edge */
    vec2 off = n * uRes.y * .11;
    float lod = mix(3.4, 1.6, slope) + log2(max(uRes.y / 900., 1.)) * .5;
    vec2 q = f + (uCam.xy - p) * uCam.z * .06;
    vec3 c;
    c.r = textureLod(uBg, cover(q + off * .92), lod).r;
    c.g = textureLod(uBg, cover(q + off), lod).g;
    c.b = textureLod(uBg, cover(q + off * 1.09), lod).b;
    /* gold keeps its own hue instead of turning the blue sky green */
    float cl = dot(c, vec3(.3, .55, .15));
    vec3 au = mix(vec3(.34, .19, .03), vec3(1.0, .74, .29), smoothstep(.02, .72, cl)) * 1.04;
    vec3 body = mix(mix(au, c * vec3(1.15, .9, .55), .22), c * vec3(.93, 1.0, 1.07), m);
    vec3 lit = mix(vec3(1., .80, .40), vec3(.92, .97, 1.), m);
    vec3 gl = body * mix(1.04, .94, t) + lit * mix(vec3(.02), vec3(.10), m);

    /* rim light from the sun position, bounce from behind */
    vec2 L = normalize(uLight - f + .001);
    float ld = dot(n, L);
    float near = 1. - smoothstep(0., uRes.y * 1.25, length(uLight - f));
    gl += lit * pow(max(ld, 0.), 1.4) * (1.05 + near * .8);
    gl += lit * pow(max(-ld, 0.), 2.) * .28;
    gl += lit * smoothstep(1.8, 0., abs(px - 1.1)) * .42;
    gl += lit * near * near * .10;
    gl *= 1. - .22 * smoothstep(.15, .75, t) * (1. - smoothstep(.75, 1., t));

    /* engraved traces: light climbs from the neck to every node */
    float tr = fd.g * toPx;
    float ta = smoothstep(-.7, .7, tr);
    float pulse = pow(max(.5 + .5 * cos(6.28318 * (fd.b / 520. - uTime * .22)), 0.), 14.);
    vec3 cold = mix(c * 1.35, vec3(1., .88, .62), .45);
    vec3 trace = mix(cold, vec3(1.35, 1.12, .72), pulse);
    gl += vec3(1., .72, .28) * exp(min(tr, 0.) * .15) * pulse * .6 * step(p.x, 545.);
    gl = mix(gl, trace, ta * step(p.x, 545.));

    /* rails carry the same light onward */
    float core = smoothstep(8., 15., d) * step(545., p.x);
    float run = pow(max(.5 + .5 * cos(6.28318 * (p.x / 1500. - uTime * .16)), 0.), 60.);
    gl += lit * core * run * 1.1;
    float front = exp(-abs(uReveal - p.x) * .012) * step(545., p.x);
    gl += lit * front * .9;

    col = mix(col, gl, a);
  }

  /* dusk deepens as you travel */
  float lum = dot(col, vec3(.3, .59, .11));
  col = mix(col, col * vec3(.42, .52, .66) + smoothstep(.62, 1., lum) * .12, uNight);
  vec2 v = f / uRes;
  col *= 1. - .34 * smoothstep(.55, 1., v.y) - .22 * smoothstep(.22, 0., v.y);
  col += (hash(f + uTime) - .5) / 140.;
  o = vec4(col, 1.);
}`;

export interface GlassState { x: number; y: number; scale: number; reveal: number; night: number; panX: number; zoom: number; intro: number }

export async function createGlass(canvas: HTMLCanvasElement, bgUrl: string, state: GlassState, focus: () => number) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no webgl2');
  const small = innerWidth < 900;
  const k = small ? 0.5 : 0.66, pad = 48;
  const fw = Math.ceil(3109 * k) + pad * 2, fh = Math.ceil(742 * k) + pad * 2;

  const field = new Promise<{ field: Float32Array; rails: Float32Array }>((res, rej) => {
    const w = new Worker(new URL('./field.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = (e) => { res(e.data); w.terminate(); };
    w.onerror = rej;
    w.postMessage({ head: logo.head, ip: logo.ip, se: logo.se, w: fw, h: fh, k, pad });
  });
  const img = new Image(); img.src = bgUrl;
  const [data] = await Promise.all([field, img.decode()]);

  const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)!); return x; };
  const pr = gl.createProgram()!; gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)!);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const tex = (unit: number, mip: boolean) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, mip ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, mip ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); };
  tex(0, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
  tex(1, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, fw, fh, 0, gl.RGBA, gl.FLOAT, data.field);
  tex(2, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, fw, fh, 0, gl.RED, gl.FLOAT, data.rails);
  const U = (n: string) => gl.getUniformLocation(pr, n);
  const u = Object.fromEntries(['uBg', 'uField', 'uRails', 'uRes', 'uBgSize', 'uFieldSize', 'uLight', 'uPan', 'uCam', 'uTime', 'uReveal', 'uK', 'uPad', 'uNight', 'uZoom', 'uShift'].map((n) => [n, U(n)]));
  gl.uniform1i(u.uBg, 0); gl.uniform1i(u.uField, 1); gl.uniform1i(u.uRails, 2);
  gl.uniform2f(u.uBgSize, img.naturalWidth, img.naturalHeight); gl.uniform2f(u.uFieldSize, fw, fh); gl.uniform1f(u.uK, k); gl.uniform1f(u.uPad, pad);

  /* full sharpness where the machine can hold it, a little less where it cannot */
  let dpr = 1, quality = 1;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, small ? 2 : 1.5) * quality;
    const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (canvas.width === w && canvas.height === h) return;
    canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
  };
  size(); addEventListener('resize', size);

  /* the light: low sun on the right, drawn towards the pointer */
  const sun = { x: 0.82, y: 0.3, tx: 0.82, ty: 0.3 };
  addEventListener('pointermove', (e) => { sun.tx = e.clientX / innerWidth; sun.ty = e.clientY / innerHeight; }, { passive: true });

  const t0 = performance.now();
  const draw = () => {
    sun.x += (sun.tx - sun.x) * 0.045; sun.y += (sun.ty - sun.y) * 0.045;
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform3f(u.uCam, state.x, state.y, state.scale * state.intro * dpr);
    gl.uniform2f(u.uLight, sun.x * canvas.width, sun.y * canvas.height);
    gl.uniform2f(u.uPan, state.panX + (sun.x - 0.5) * 0.008, (sun.y - 0.5) * 0.006);
    gl.uniform1f(u.uReveal, state.reveal); gl.uniform1f(u.uNight, state.night); gl.uniform1f(u.uZoom, state.zoom); gl.uniform1f(u.uShift, focus());
    gl.uniform1f(u.uTime, (performance.now() - t0) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    /* one still frame, redrawn only when the window changes */
    draw(); addEventListener('resize', () => requestAnimationFrame(draw));
    return { draw };
  }
  /* drawn on the page's own clock, right after the scroll position is known */
  let on = false, last = 0; const spent: number[] = [];
  const frame = () => {
    draw();
    const now = performance.now(); if (last) spent.push(now - last); last = now;
    if (spent.length === 50) { const mid = spent.sort((a, b) => a - b)[25]; spent.length = 0; if (mid > 22 && quality > 0.55) { quality *= 0.8; size(); } }
  };
  new IntersectionObserver(([e]) => { if (e.isIntersecting === on) return; on = e.isIntersecting; last = 0; spent.length = 0; on ? gsap.ticker.add(frame) : gsap.ticker.remove(frame); }).observe(canvas);
  return { draw };
}
