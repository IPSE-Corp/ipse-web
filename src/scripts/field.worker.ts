/* Turns the logo's vector paths into two field textures for the glass shader.
   field  R  signed distance of the glass head (positive inside), in field pixels
          G  signed distance of the circuit traces engraved in the head
          B  distance travelled along those traces, for light that flows
          A  material: 0 gold, 1 silver
   rails  R  signed distance of the I-P-S-E rails                                  */
const INF = 1e20;

function edt1d(f: Float64Array, d: Float64Array, v: Uint16Array, z: Float64Array, n: number) {
  v[0] = 0; z[0] = -INF; z[1] = INF;
  for (let q = 1, k = 0, s = 0; q < n; q++) {
    const q2 = q * q;
    do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
    k++; v[k] = q; z[k] = s; z[k + 1] = INF;
  }
  for (let q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; const qr = q - r; d[q] = f[r] + qr * qr; }
}
function edt(g: Float64Array, w: number, h: number) {
  const m = Math.max(w, h); const f = new Float64Array(m), d = new Float64Array(m), z = new Float64Array(m + 1), v = new Uint16Array(m);
  for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1d(f, d, v, z, h); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
  for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) f[x] = g[o + x]; edt1d(f, d, v, z, w); for (let x = 0; x < w; x++) g[o + x] = Math.sqrt(d[x]); }
}
/* signed distance from antialiased coverage, positive inside */
function sdf(a: Float32Array, w: number, h: number) {
  const o = new Float64Array(w * h), i = new Float64Array(w * h);
  for (let k = 0; k < a.length; k++) {
    const c = a[k];
    if (c <= 0) { o[k] = INF; i[k] = 0; } else if (c >= 1) { o[k] = 0; i[k] = INF; }
    else { const d = 0.5 - c; o[k] = d > 0 ? d * d : 0; i[k] = d < 0 ? d * d : 0; }
  }
  edt(o, w, h); edt(i, w, h);
  const r = new Float32Array(w * h);
  for (let k = 0; k < r.length; k++) r[k] = i[k] - o[k];
  return r;
}

/* box blur: takes the pixel wobble out of the bevel */
function soften(a: Float32Array, w: number, h: number, r: number) {
  const t = new Float32Array(a.length), n = 2 * r + 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += a[y * w + Math.min(w - 1, Math.max(0, x + i))]; t[y * w + x] = s / n; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[Math.min(h - 1, Math.max(0, y + i)) * w + x]; a[y * w + x] = s / n; }
}

self.onmessage = (e: MessageEvent) => {
  const { head, ip, se, w, h, k, pad } = e.data as { head: string; ip: string; se: string; w: number; h: number; k: number; pad: number };
  const cv = new OffscreenCanvas(w, h);
  const c = cv.getContext('2d', { willReadFrequently: true })!;
  const cover = (d: string) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(k, 0, 0, k, pad, pad);
    c.fillStyle = '#fff'; c.fill(new Path2D(d), 'evenodd');
    const px = c.getImageData(0, 0, w, h).data; const a = new Float32Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = px[i * 4 + 3] / 255;
    return a;
  };
  const aHead = cover(head), aIp = cover(ip), aSe = cover(se);

  /* close the head: its circuit traces become engraving, not gaps. The crown is
     convex, so it takes a much wider closing, which keeps its outline perfectly round. */
  const dHead = sdf(aHead, w, h);
  const close = (R: number) => {
    const g = new Float32Array(w * h);
    for (let i = 0; i < g.length; i++) g[i] = Math.min(1, Math.max(0, dHead[i] + R + 0.5));
    return sdf(g, w, h);
  };
  const R = 14 * k, RC = Math.min(pad - 4, 90 * k), crown = 260 * k + pad;
  const dFace = close(R), dCrown = close(RC);
  const solid = new Float32Array(w * h), depth = new Float32Array(w * h);
  for (let i = 0; i < solid.length; i++) {
    const c = Math.min(1, Math.max(0, (crown - ((i / w) | 0)) / 12));
    depth[i] = (dFace[i] - R) * (1 - c) + (dCrown[i] - RC) * c;
    solid[i] = Math.min(1, Math.max(0, depth[i] + 0.5));
  }

  const trace = new Float32Array(w * h);
  const rails = new Float32Array(w * h);
  for (let i = 0; i < rails.length; i++) {
    trace[i] = Math.max(0, solid[i] - aHead[i]) * (depth[i] > 3 * k ? 1 : 0);
    rails[i] = Math.min(1, aIp[i] + aSe[i]);
    solid[i] = Math.max(solid[i], aHead[i]);
  }
  const dSolid = sdf(solid, w, h), dRails = sdf(rails, w, h), dTrace = sdf(trace, w, h);
  for (let n = 0; n < 2; n++) { soften(dSolid, w, h, 2); soften(dRails, w, h, 2); }
  soften(dTrace, w, h, 1);

  /* light travels: breadth-first distance inside the traces, starting at the neck */
  const flow = new Float32Array(w * h).fill(-1);
  const inside = (i: number) => trace[i] > 0.35;
  const queue = new Int32Array(w * h); let qh = 0, qt = 0;
  const nb = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1];
  const run = () => { while (qh < qt) { const i = queue[qh++]; for (let n = 0; n < 8; n++) { const j = i + nb[n]; if (j >= 0 && j < flow.length && flow[j] < 0 && inside(j)) { flow[j] = flow[i] + (n < 4 ? 1 : 1.2); queue[qt++] = j; } } } };
  for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) { const i = y * w + x; if (flow[i] < 0 && inside(i)) { flow[i] = (x % 97) * 1.7; queue[qt++] = i; run(); } }

  /* carry the flow outwards from the traces, so their glow and edges sample smoothly */
  qh = 0; qt = 0;
  for (let i = 0; i < flow.length; i++) if (flow[i] >= 0) queue[qt++] = i;
  while (qh < qt) { const i = queue[qh++]; for (let n = 0; n < 8; n++) { const j = i + nb[n]; if (j >= 0 && j < flow.length && flow[j] < 0) { flow[j] = flow[i]; queue[qt++] = j; } } }

  const out = new Float32Array(w * h * 4);
  const ipEnd = 1700 * k + pad;
  const dSe = sdf(aSe, w, h), dIp = sdf(aIp, w, h);
  for (let i = 0; i < flow.length; i++) {
    const x = i % w;
    out[i * 4] = dSolid[i]; out[i * 4 + 1] = dTrace[i]; out[i * 4 + 2] = flow[i] / k;
    out[i * 4 + 3] = x > ipEnd ? 1 : Math.min(1, Math.max(0, (dSe[i] - dIp[i]) * 0.5 + 0.5)) * (x > 1000 * k + pad ? 1 : 0);
  }
  (self as any).postMessage({ field: out, rails: dRails }, [out.buffer, dRails.buffer]);
};
