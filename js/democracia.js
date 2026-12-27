// Asamblea Legislativa, Plaza de la Democracia y Museo Nacional (Cuartel Bellavista).
// Huellas de OpenStreetMap; proporciones y materiales interpretados a mano a partir de fotos de referencia.
import * as THREE from 'three';
import { M, U, Malla, altura, material, azar, lim, enTramo } from './base.js';
const PI = Math.PI, ASA = 'Asamblea Legislativa de la República de Costa Rica', MUS = 'Museo Nacional de Costa Rica', PLZ = 'Plaza de la Democracia y de la Abolición del Ejército';
// Asamblea: marco local con +x al sur (fachada principal) y +z al oeste.
const A = { x: 801.8, z: -31, a: PI / 2 + .068, D: 26, W: 23.4, E: -2, H: 76, B: 10 };
const ca = Math.cos(A.a), sa = Math.sin(A.a), local = (x, z) => [(x - A.x) * ca + (z - A.z) * sa, -(x - A.x) * sa + (z - A.z) * ca];
const GR = { w0: 10, w1: -2, n: 15 };          // grada que sube de oeste a este frente a la fachada
function podio(x, z) {
  const [u, w] = local(x, z); if (u < A.D - 1 || u > 38.5 || Math.abs(w) > A.W) return null; if (u < 34.5 || w < GR.w1) return A.E;
  if (w > GR.w0) return null; const k = Math.floor((GR.w0 - w) / (GR.w0 - GR.w1) * GR.n) + 1; return A.E - (GR.n - Math.min(k, GR.n)) * .3;
}
// ---------- terrazas de la plaza: niveles de 1,2 m con descansos y tres gradas intermedias
const P = 1.2, CORTES = [.5, .675, .85, 1.025], NU = 30, NV = 44; let Q, F;
const nivel = f => { const k = Math.floor(f / P), r = f - k * P; let n = 0; while (n < 4 && r >= CORTES[n]) n++; return k * P + .55 + n * .3; };
const punto = (u, v) => [(1 - v) * ((1 - u) * Q[0] + u * Q[6]) + v * ((1 - u) * Q[2] + u * Q[4]), (1 - v) * ((1 - u) * Q[1] + u * Q[7]) + v * ((1 - u) * Q[3] + u * Q[5])];
function campo(u, v) { const a = Math.min(u * NU, NU - 1e-6), b = Math.min(v * NV, NV - 1e-6), i = a | 0, j = b | 0, s = a - i, t = b - j, k = j * (NU + 1) + i; return s + t <= 1 ? F[k] + (F[k + 1] - F[k]) * s + (F[k + NU + 1] - F[k]) * t : F[k + NU + 2] + (F[k + NU + 1] - F[k + NU + 2]) * (1 - s) + (F[k + 1] - F[k + NU + 2]) * (1 - t); }
function plaza(x, z) {
  let v = (z - 18) / 107, u = .5; for (let k = 0; k < 4; k++) { const xa = Q[0] + (Q[2] - Q[0]) * v, xb = Q[6] + (Q[4] - Q[6]) * v; u = (x - xa) / (xb - xa); const za = (1 - u) * Q[1] + u * Q[7], zb = (1 - u) * Q[3] + u * Q[5]; v = (z - za) / (zb - za); }
  return u < 0 || u > 1 || v < 0 || v > 1 ? null : nivel(campo(u, v));
}
export function preparaDemocracia() {
  const p = M.huella(PLZ); if (!p || p.length !== 8 || !M.huella(ASA)) return; Q = p; F = []; const y = altura;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const [x, z] = punto(i / NU, j / NV); let s = 0; for (let k = 0; k < 8; k++) s += y(x + Math.cos(k * PI / 4) * 8, z + Math.sin(k * PI / 4) * 8); F.push(Math.max(y(x, z), s / 8)); }
  M.pisos.push({ b: [750, 12, 840, 132], f: plaza }, { b: [772, -12, 830, 14], f: podio }); M.democracia = true;
}
export const esPropio = (n, b) => M.propio?.has(n) || M.democracia && (n === ASA || n === MUS && b[2] - b[0] > 50);
// Volúmenes sin nombre que en la realidad son gradas, el monumento o el domo.
export const omiteAqui = (x, z, n) => M.democracia && !n && (x > 811 && x < 840 && z > -28 && z < 13 || x > 756 && x < 836 && z > 18 && z < 128);

function concreto(an, al, semilla, centro) {   // paneles desfasados, juntas, huecos de formaleta y ranuras
  const e = 18, c = document.createElement('canvas'); c.width = an * e; c.height = al * e; const x = c.getContext('2d'), r = azar(semilla), nf = 17, hf = al / nf; x.scale(e, e);
  x.fillStyle = '#b3b1ab'; x.fillRect(0, 0, an, al); const ran = [];
  for (let f = 0; f < nf; f++) {
    let u = -r() * 5; const y = f * hf; while (u < an) {
      const w = 4 + r() * 4.6, g = 164 + r() * 30 | 0, dy = (r() < .5 ? .5 : 0) * (f && f < nf - 1 ? 1 : 0); x.fillStyle = `rgb(${g},${g - 1},${g - 6})`; x.fillRect(u, y - dy, w, hf + dy);
      for (let k = 0; k < 7; k++) { x.fillStyle = `rgba(${r() < .6 ? '70,68,62' : '235,232,222'},${.03 + r() * .07})`; x.fillRect(u + r() * w, y, .1 + r() * 1.4, hf * (.4 + r() * .6)); }
      x.fillStyle = 'rgba(70,68,64,.55)'; for (let a = .7; a < w - .3; a += 1.3) for (const b of [.8, hf - .9]) x.fillRect(u + a, y + b, .09, .09);
      x.fillStyle = '#63625e'; x.fillRect(u, y - dy, w, .09); x.fillRect(u, y - dy, .09, hf + dy); x.fillStyle = 'rgba(255,255,250,.28)'; x.fillRect(u + .09, y - dy + .09, w, .05);
      const d = Math.abs((u / an - centro) - (y / al - .5) * .28), pr = f > 0 && f < nf - 1 ? .95 - d * 1.75 : 0; if (r() < pr && u > 1.5 && u < an - 1.5) ran.push([u, y + .35]); u += w;
    }
  }
  for (const [u, y] of ran) { x.fillStyle = '#d5d2ca'; x.fillRect(u - .1, y - .05, .85, hf - .6); x.fillStyle = '#0b0e12'; x.fillRect(u, y, .62, hf - .7); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const mueve = [];
export const animaDemocracia = t => { for (const f of mueve) f(t); };

export function creaDemocracia(escena, listaE) {
  if (!M.democracia) return; asamblea(escena, listaE); terrazas(escena); museo(escena, listaE);
}
function asamblea(escena, listaE) {
  const e = listaE.find(q => q.n === ASA); if (e) e.H = A.E + A.H - e.y0;
  const G = new THREE.Group(); G.position.set(A.x, A.E, A.z); G.rotation.y = -A.a; escena.add(G); const { D, W, H, B } = A, al = H - B;
  const mat = m => material({ color: false, mapa: m, frag: 'altoLuz=.35;', final: 'outgoingLight+=diffuseColor.rgb*vec3(.85,.9,1.)*uNoche*.16*smoothstep(60.,0.,vW.y);if(diffuseColor.r<.03&&length(diffuseColor.rgb)<.03)outgoingLight+=vec3(1.,.93,.78)*uNoche*(.35+.9*step(.45,az(floor(vW.xz*.6)+floor(vW.y*.26))));' });
  const cara = (an, s, c, ry, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(an, al), mat(concreto(an, al, s, c))); m.rotation.y = ry; m.position.set(x, B + al / 2, z); m.castShadow = m.receiveShadow = true; G.add(m); };
  cara(2 * W, 11, .5, PI / 2, D, 0); cara(2 * W, 12, .5, -PI / 2, -D, 0); cara(2 * D, 13, .52, PI, 0, -W);
  // costado oeste con el gran vacío
  const h = { x0: -1, x1: 18, y0: B + al * .24, y1: B + al * .8 }, s = new THREE.Shape([[-D, B], [D, B], [D, H], [-D, H]].map(q => new THREE.Vector2(...q))); s.holes.push(new THREE.Path([[h.x0, h.y0], [h.x0, h.y1], [h.x1, h.y1], [h.x1, h.y0]].map(q => new THREE.Vector2(...q))));
  const go = new THREE.ShapeGeometry(s), uv = go.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + D) / (2 * D), (uv.getY(i) - B) / al); const o = new THREE.Mesh(go, mat(concreto(2 * D, al, 14, -.35))); o.position.z = W; o.castShadow = o.receiveShadow = true; G.add(o);
  const g = new Malla(), C = '#a8a69f', BE = '#d9cfbb', V = '#1d2a33'; g.mt.makeTranslation(0, 0, 0); const ah = h.x1 - h.x0, hh = h.y1 - h.y0, mx = (h.x0 + h.x1) / 2, pf = 6;
  for (const [x, w] of [[h.x0 - .15, .3], [h.x1 + .15, .3]]) g.caja(C, x, h.y0, W - pf / 2 - .02, w, hh, pf); for (const y of [h.y0 - .3, h.y1]) g.caja(C, mx, y, W - pf / 2 - .02, ah, .3, pf); g.caja(V, mx, h.y0, W - pf, ah, hh, .3);
  const r = azar(5), col = ['#8c3b32', '#c9a24a', '#3f6d74', '#d8d2c0', '#5b4a3c', '#29343b', '#29343b']; for (let y = h.y0; y < h.y1 - 2; y += 3.7) { g.caja('#c9c5ba', mx, y, W - pf + .5, ah, .35, 1); for (let x = h.x0 + .6; x < h.x1 - .6; x += 1.5) { g.caja(col[r() * 7 | 0], x + .5, y + .5, W - pf + .2, 1, 2.6, .12, 0, r() < .5 ? .5 : .05); g.caja('#d9d6cc', x + 1.25, y + .35, W - pf + .35, .1, 3.3, .3); } }
  // basamento beige, pórtico con aletas
  const p0 = -.36 * 2 * W, p1 = .2 * 2 * W, i = .35, hp = 9.2; // el pórtico queda cargado al este
  g.caja(BE, -3.5, -8, 0, 2 * D - 7 - i * 2, B + 8, 2 * W - i * 2); const sol = (z0, z1) => g.caja(BE, D - 3.5 - i, -8, (z0 + z1) / 2, 7, B + 8, z1 - z0); sol(-W + i, p0); sol(p1, W - i); g.caja(BE, D - 3.5 - i, hp, (p0 + p1) / 2, 7, B - hp, p1 - p0); g.caja('#cfc8b8', D - 3.5 - i, -8, (p0 + p1) / 2, 7, 8.02, p1 - p0);
  g.caja(V, D - 7, 0, (p0 + p1) / 2, .3, hp, p1 - p0, 0, .22); for (let k = 0; k <= 9; k++) { const z = p0 + (p1 - p0) * k / 9; if (k && k < 9) g.caja('#d2c7b2', D - 2.4, 0, z, 4, hp, .55); if (k < 9) { g.caja('#8b8d8c', D - .6, 0, z + (p1 - p0) / 18, .06, 1.1, (p1 - p0) / 9 - .8); g.caja('#5f6f78', D - 6.8, .2, z + (p1 - p0) / 18, .1, 4, 2, 0, .5); } }
  // azotea hundida con patio
  const T = H - 5; g.caja('#8f8d87', 0, T - .3, 0, 2 * D - .4, .3, 2 * W - .4); for (const [x, z, a, b] of [[D - 1.6, 0, 3.1, 2 * W - .1], [1.6 - D, 0, 3.1, 2 * W - .1], [0, W - 1.6, 2 * D - 6, 3.1], [0, 1.6 - W, 2 * D - 6, 3.1]]) g.caja('#b4b2ab', x, T - .2, z, a, 5.15, b);
  g.caja('#22323a', -1, T, -1, 21, .15, 15, 0, .3); for (let k = 0; k <= 12; k++) g.caja('#d6d4cc', -11.5 + k * 1.75, T, -1, .14, 1.2, 15.4); g.caja('#a9a7a1', D - 7, T, W - 7, 6, 7.6, 5); g.caja('#a9a7a1', -D + 8, T, -W + 7, 8, 7.2, 5); for (let k = 0; k < 7; k++) g.caja('#c4c5c3', D - 7 - k * 3, T, -W + 5.5, 2, 1.4, 1.8); 
  // podio, grada, jardinera y muro verde
  const hon = 9; g.caja('#bcb5a6', (D + 34.5) / 2, -hon, 0, 34.5 - D, hon, 2 * W); g.caja('#bcb5a6', 36.5, -hon, (GR.w1 - W) / 2, 4, hon, W + GR.w1); const tr = (GR.w0 - GR.w1) / GR.n; for (let k = 1; k <= GR.n; k++) { const y = -(GR.n - k) * .3, z = GR.w0 - (k - .5) * tr; g.caja(k % 2 ? '#8f8478' : '#978c80', 36.5, y - hon, z, 4, hon, tr); g.caja('#c9bfae', 36.5, y - .05, z + tr / 2 - .06, 4.01, .06, .12); }
  g.caja('#e4ded0', 34.6, -hon, (GR.w0 + GR.w1) / 2, .35, hon + .95, GR.w0 - GR.w1); g.caja('#2c3a2a', 34.6, -hon, (W + GR.w0) / 2, .25, hon - .4, W - GR.w0); g.caja('#ddd6c6', 34.5, -.4, (W + GR.w0) / 2, .6, .5, W - GR.w0); for (let k = 0; k < 90; k++) g.caja(r() < .5 ? '#48662f' : '#5e7a3a', 34.8, -7 + r() * 6, GR.w0 + .4 + r() * (W - GR.w0 - .8), .2, .4 + r() * .7, .4 + r());
  for (let k = 0; k < 130; k++) g.pon(new THREE.ConeGeometry(.22, .8 + r() * .7, 4), r() < .6 ? '#b99a4c' : '#8a8f45', 32.4 + r() * 1.8, .4, GR.w0 + .6 + r() * (W - GR.w0 - 1.2)); g.caja('#cfc7b6', 33.2, 0, (W + GR.w0) / 2, 2.8, .45, W - GR.w0); for (const [z, q] of [[13.2, .95], [15.6, 1.15], [18.4, .85]]) g.pon(new THREE.SphereGeometry(q, 20, 14), '#7d6a55', 30.4, q, z);
  for (let z = -W + .3; z < GR.w1; z += 2.4) g.caja('#a9adad', 38.3, 0, z, .06, 1, .06); g.caja('#a9adad', 38.3, 1, (GR.w1 - W) / 2, .07, .06, W + GR.w1);
  g.cil('#d5d8d9', 31, 0, 8.5, .14, 21, .08, 10); g.pon(new THREE.SphereGeometry(.2, 8, 6), '#d8b23c', 31, 21.1, 8.5);
  for (const [x, z] of [[33, -6], [33, 4], [30, -20], [30, 21]]) { g.cil('#4a4f52', x, 0, z, .08, 6, .06, 6); g.caja('#4a4f52', x, 6, z, .3, .1, 1.7); for (const q of [-.6, .6]) g.caja('#fff2d6', x, 5.95, z + q, .24, .05, .4, 0, 1); }
  const me = new THREE.Mesh(g.geo(), material({ emi: true, frag: 'diffuseColor.rgb*=.93+.12*ru(vW.xz*.7+vW.y*.5);altoLuz=.5;' })); me.castShadow = me.receiveShadow = true; G.add(me);
  // bandera
  const cb = document.createElement('canvas'); cb.width = 100; cb.height = 60; const b = cb.getContext('2d'); [['#12307c', 0, 60], ['#fff', 10, 40], ['#ce1126', 20, 20]].forEach(([f, y, a]) => { b.fillStyle = f; b.fillRect(0, y, 100, a); }); const tb = new THREE.CanvasTexture(cb); tb.colorSpace = THREE.SRGBColorSpace;
  const gb = new THREE.PlaneGeometry(6, 3.6, 14, 3).translate(3, 0, 0), ba = new THREE.Mesh(gb, material({ color: false, mapa: tb, side: THREE.DoubleSide })); ba.position.set(31, 19, 8.5); ba.rotation.y = -2.2; ba.castShadow = true; G.add(ba); const pb = gb.attributes.position; mueve.push(t => { for (let k = 0; k < pb.count; k++) { const x = pb.getX(k); pb.setZ(k, Math.sin(x * 1.5 - t * 4.5) * .09 * x + Math.sin(x * .7 - t * 2) * .05 * x); } pb.needsUpdate = true; gb.computeVertexNormals(); });
}
function terrazas(escena) {
  const X0 = 754, Z0 = 15, AN = 83, AL = 116, e = 14, c = document.createElement('canvas'); c.width = AN * e; c.height = AL * e; const x = c.getContext('2d'), r = azar(21); x.scale(e, e); x.fillStyle = '#aaa79e'; x.fillRect(0, 0, AN, AL); x.save(); x.translate(12, 0); x.rotate(.085);
  for (let i = -20; i < 100; i += 1) for (let j = -10; j < 125; j += 1) { const g = 158 + r() * 22 | 0; x.fillStyle = `rgb(${g},${g - 2},${g - 9})`; x.fillRect(i + .03, j + .03, .94, .94); } x.restore(); x.translate(-X0, -Z0);
  const pol = (p, f) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.fill(); };
  const jard = [[770, 30, 777, 38, 776, 52, 769, 46], [800, 62, 808, 74, 804, 84, 796, 72], [812, 84, 826, 98, 825, 105, 812, 93], [790, 92, 800, 104, 790, 116, 782, 104]], tier = [[762, 66, 778, 78, 779, 88, 761, 82], [764, 92, 776, 98, 762, 112, 759, 110], [806, 104, 824, 120, 806, 121]];
  for (const p of tier) pol(p, '#8a5040'); for (const p of jard) pol(p, '#58713a'); x.strokeStyle = '#d3b987'; x.lineWidth = 1.1; x.lineJoin = 'round'; for (const s of M.calles) if (s.c === 9 && s.p[0] > 754 && s.p[0] < 836 && s.p[1] > 14 && s.p[1] < 130) { x.beginPath(); for (let i = 0; i < s.p.length; i += 2) x.lineTo(s.p[i], s.p[i + 1]); x.stroke(); }
  x.strokeStyle = '#c9b48c'; x.lineWidth = .8; for (const q of [6, 4.2, 2.4]) { x.beginPath(); x.arc(814, 44, q, 0, 7); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const pos = [], nor = [], col = [], uvs = [], ver = (p, n, k) => { pos.push(...p); nor.push(...n); col.push(k, k, k); uvs.push((p[0] - X0) / AN, 1 - (p[2] - Z0) / AL); }, tri = (a, b, c2, n, k) => { ver(a, n, k); ver(b, n, k); ver(c2, n, k); };
  const muro = (a, b, y0, y1, k) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); if (l < 1e-4) return; const n = [dz / l, 0, -dx / l], q = [[a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]]]; tri(q[0], q[1], q[2], n, k); tri(q[2], q[1], q[3], n, k); };
  const cortes = (a, b) => { const o = []; for (let k = Math.floor(a / P) - 1; k <= Math.floor(b / P) + 1; k++) for (const s of CORTES) { const v = k * P + s; if (v > a && v < b) o.push(v); } return o; };
  const recorta = (p, v, may) => { const o = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], da = may ? a[2] - v : v - a[2], db = may ? b[2] - v : v - b[2]; if (da >= 0) o.push(a); if (da * db < 0) { const s = da / (da - db); o.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, v]); } } return o; };
  const N = (i, j) => [...punto(i / NU, j / NV), F[j * (NU + 1) + i]];
  const haz = T => { const f = T.map(q => q[2]), a = Math.min(...f), b = Math.max(...f), cs = cortes(a, b), lims = [a - 1, ...cs, b + 1]; for (let i = 0; i < lims.length - 1; i++) { let p = recorta(recorta(T, lims[i], true), lims[i + 1], false); if (p.length < 3) continue; const y = nivel((Math.max(a, lims[i]) + Math.min(b, lims[i + 1])) / 2); let s = 0; for (let k = 0; k < p.length; k++) { const q = p[(k + 1) % p.length]; s += p[k][0] * q[1] - q[0] * p[k][1]; } if (s > 0) p.reverse(); for (let k = 2; k < p.length; k++) tri([p[0][0], y, p[0][1]], [p[k - 1][0], y, p[k - 1][1]], [p[k][0], y, p[k][1]], [0, 1, 0], 1);
    if (i < lims.length - 2) { const v = lims[i + 1], l = p.filter(q => Math.abs(q[2] - v) < 1e-7); if (l.length >= 2) { const [q1, q2] = l, may = T.reduce((m, q) => q[2] > m[2] ? q : m), dx = q2[0] - q1[0], dz = q2[1] - q1[1], sg = dz * (may[0] - q1[0]) - dx * (may[1] - q1[1]); sg < 0 ? muro(q1, q2, y, y + .3, .8) : muro(q2, q1, y, y + .3, .8); } } } };
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { haz([N(i, j), N(i + 1, j), N(i, j + 1)]); haz([N(i + 1, j + 1), N(i, j + 1), N(i + 1, j)]); }
  const borde = (a, b) => { const cs = cortes(Math.min(a[2], b[2]), Math.max(a[2], b[2])).map(v => (v - a[2]) / (b[2] - a[2])).sort((p, q) => p - q), s = [0, ...cs, 1], en = q => [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; for (let i = 0; i < s.length - 1; i++) { const m = (s[i] + s[i + 1]) / 2, y = nivel(a[2] + (b[2] - a[2]) * m); muro(en(s[i]), en(s[i + 1]), y - 2.5, y, .7); } };
  for (let i = 0; i < NU; i++) { borde(N(i, 0), N(i + 1, 0)); borde(N(i + 1, NV), N(i, NV)); } for (let j = 0; j < NV; j++) { borde(N(0, j + 1), N(0, j)); borde(N(NU, j), N(NU, j + 1)); }
  const ge = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', pos, 3], ['normal', nor, 3], ['color', col, 3], ['uv', uvs, 2]]) ge.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); const m = new THREE.Mesh(ge, material({ mapa: t, side: THREE.DoubleSide, frag: '{float d=length(vW-cameraPosition);diffuseColor.rgb*=1.+(ru(vW.xz*23.)-.5)*.35*smoothstep(40.,5.,d);diffuseColor.rgb*=.92+.14*ru(vW.xz*.25);diffuseColor.rgb*=1.-uMojado*.35;}' })); m.castShadow = m.receiveShadow = true; escena.add(m);
  // mobiliario
  const g = new Malla(), solido = (x2, z2, q) => M.troncos.mete({ x: x2, z: z2, r: q }, x2 - q - 1, z2 - q - 1, x2 + q + 1, z2 + q + 1); const en = (x2, z2, a = 0) => g.mt.makeRotationY(-a).setPosition(x2, altura(x2, z2), z2);
  const jar = new THREE.CylinderGeometry(1.05, .7, .85, 4, 1).rotateY(PI / 4); for (const s of M.calles) if (s.c === 9 && s.L > 18 && s.p[0] > 754 && s.p[0] < 836 && s.p[1] > 14 && s.p[1] < 130) for (let d = 5; d < s.L - 3; d += 9) { const o = enTramo(s, d), x2 = o.x - Math.sin(o.a) * 1.7, z2 = o.z + Math.cos(o.a) * 1.7; if (plaza(x2, z2) === null) continue; en(x2, z2, o.a); if (r() < .3) { g.cil('#3f6157', 0, 0, 0, .13, .5, .1, 8); g.cil('#3f6157', 0, .4, 0, .075, 4, .06, 8); g.pon(new THREE.SphereGeometry(.24, 10, 8), '#fff3d6', 0, 4.5, 0, 0, 1); g.pon(new THREE.SphereGeometry(.33, 12, 6, 0, PI * 2, 0, PI / 2), '#4d7065', 0, 4.55, 0); solido(x2, z2, .15); M.luz(x2, z2, 26); } else { g.pon(jar, '#8b8880', 0, .42, 0); g.pon(jar, '#6d6a62', 0, .84, 0, 0, 0, .8, .03, .8); if (r() < .6) for (let k = 0; k < 6; k++) g.pon(new THREE.ConeGeometry(.3, .9, 5), k % 2 ? '#5f7f3b' : '#46672f', (r() - .5) * .8, 1.15, (r() - .5) * .8, 0, 0, 1, 1, 1, (r() - .5) * .8, (r() - .5) * .8); solido(x2, z2, .8); } }
  for (const p of jard) { const cx = (p[0] + p[2] + p[4] + p[6]) / 4, cz = (p[1] + p[3] + p[5] + p[7]) / 4; for (let k = 0; k < 34; k++) { const a = r() * 6.3, d = r() * 5, x2 = cx + Math.cos(a) * d, z2 = cz + Math.sin(a) * d; en(x2, z2); const f = r(); g.pon(new THREE.IcosahedronGeometry(.45 + r() * .35, 1), f < .45 ? '#55752f' : f < .7 ? '#7e9a3c' : f < .88 ? '#a5273f' : '#6e2745', 0, .25, 0, 0, 0, 1, .75, 1); } }
  for (const [x2, z2, f, k] of [[766, 74, '#5f3d8f', 0], [770, 78, '#1f8f8a', 1], [800, 118, '#c22a28', 2], [816, 121, '#1d4fa3', 0]]) { en(x2, z2, k); solido(x2, z2, .8); g.caja('#c9c5bb', 0, 0, 0, 1.8, .3, 1.8); if (k === 2) for (let q = 0; q < 3; q++) g.pon(new THREE.TorusGeometry(.8, .22, 8, 16, PI * 1.4), f, q * .5 - .5, 1.3 + q * .3, 0, q, 0); else { g.pon(new THREE.BoxGeometry(.7, 3, .4), f, 0, 1.8, 0, .4, 0, 1, 1, 1, 0, .16); g.pon(new THREE.BoxGeometry(.5, 1.6, .4), f, .5, 2.4, 0, .4, 0, 1, 1, 1, 0, -.6); } }
  // monumento de base blanca con figuras de bronce
  const mo = (px, pz) => { en(px, pz, .06); solido(px, pz, 2.6); const BR = '#3c5a50', bl = '#e9e7e2', pir = (w, h, d, x2, y, z2) => g.pon(new THREE.CylinderGeometry(.62, .707, 1, 4).rotateY(PI / 4), bl, x2, y + h / 2, z2, 0, 0, w, h, d); pir(5, 1.7, 7.5, 0, 0, 0); pir(3.6, 1.1, 3.4, .4, 1.7, -1.8); const fig = (x2, y, z2, h) => { g.pon(new THREE.CapsuleGeometry(.24, h * .5, 4, 8), BR, x2, y + h * .58, z2); for (const s of [-.12, .12]) g.cil(BR, x2, y, z2 + s, .1, h * .5, .1, 7); for (const s of [-.33, .33]) g.pon(new THREE.CapsuleGeometry(.075, h * .32, 3, 6), BR, x2, y + h * .6, z2 + s, 0, 0, 1, 1, 1, s * .4, 0); g.pon(new THREE.SphereGeometry(.17, 10, 8), BR, x2, y + h + .04, z2); }; fig(.4, 2.8, -1.8, 2.5); fig(-.3, 1.7, .4, 1.7); fig(.2, 1.7, 2.1, 1.2); }; mo(830.2, 56);
  // domo metálico de la entrada al mariposario
  en(819.5, 111); solido(819.5, 111, 4.3); g.pon(new THREE.SphereGeometry(4.2, 20, 10, 0, PI * 2, 0, PI / 2), '#aab4b8', 0, 0, 0); for (let k = 0; k < 7; k++) g.pon(new THREE.TorusGeometry(4.28, .1, 5, 26, PI), '#e7ebec', 0, 0, 0, k * PI / 7);
  U.uLuz.value.needsUpdate = true;
  const mm = new THREE.Mesh(g.geo(), material({ emi: true, frag: 'altoLuz=.8;' })); mm.castShadow = mm.receiveShadow = true; escena.add(mm);
}
function museo(escena, listaE) {
  // marco local: +x al oeste (hacia la plaza), +z al norte
  const e = listaE.find(q => q.n === MUS && q.b[2] - q.b[0] > 50); if (!e) return; const a = PI + .062, cx = 868.5, cz = 79.5, L = 1, g = new Malla(), O = '#d9a237', B = '#efe8d8', T = '#8c4a37', V = '#26303a', S = '#c08d2f'; e.H = L + 9 - e.y0; g.mt.makeRotationY(-a).setPosition(cx, 0, cz);
  const HD = 29.5, HW = 52, bajo = (x, z) => altura(cx + Math.cos(a) * x - Math.sin(a) * z, cz + Math.sin(a) * x + Math.cos(a) * z);
  const ala = (x, z, ax, az2, y0, y1, vent) => { g.caja(O, x, y0, z, ax, y1 - y0, az2); g.caja(B, x, y1 - .35, z, ax + .35, .35, az2 + .35); g.caja(B, x, L + 4, z, ax + .12, .22, az2 + .12); const largoX = ax > az2, al = 1.7, l = largoX ? az2 : ax; g.fronton(T, x, y1, z, l + .5, al, (largoX ? ax : az2) + .4, largoX ? PI / 2 : 0);
    for (const [q, dx, dz, n] of [['x', 1, 0, az2], ['x', -1, 0, az2], ['z', 0, 1, ax], ['z', 0, -1, ax]]) if (vent.includes((dx || dz * 2) + '')) for (let i = 1; i < Math.floor(n / 4.2); i++) for (const y of [L + 1.1, L + 5.1]) { if (y + 2 > y1 - .5) continue; const t = -n / 2 + i * n / Math.floor(n / 4.2), px = q === 'x' ? x + dx * ax / 2 : x + t, pz = q === 'x' ? z + t : z + dz * az2 / 2, w = q === 'x'; g.caja(B, px, y - .15, pz, w ? .16 : 1.5, 2.2, w ? 1.5 : .16); g.caja(V, px, y, pz, w ? .22 : 1.1, 1.9, w ? 1.1 : .22, 0, (i * 7 + y) % 3 < 1 ? .7 : .05); g.caja(B, px, y, pz, w ? .26 : .07, 1.9, w ? .07 : .26); } };
  const y1 = L + 9; ala(HD - 17, 0, 11, 74, -9, y1, ['1', '-1']); ala(0, HW - 6, 2 * HD - 2, 10, -9, y1 - 1, ['1', '2', '-2']); ala(0, -HW + 6, 2 * HD - 2, 10, -12, y1 - 1, ['1', '2', '-2']); ala(-HD + 6, 0, 10, 2 * HW - 20, -9, y1 - 1.5, ['1', '-1']);
  // muro de contención y terraza al oeste
  g.caja('#8d8a82', HD - 6, L - .4, 0, 12, .4, 2 * HW - 22); for (let z = -HW; z < HW; z += 4) { const y = Math.min(bajo(HD, z), bajo(HD, z + 4)) - 1; g.caja(O, HD, y, z + 2, .9, L - y, 4.02); g.caja(B, HD, L, z + 2, 1.15, .22, 4.02); g.caja(S, HD + .02, y, z + 2, 1.0, 1.35, 4.02); g.caja(O, HD, L + .2, z, .7, 1.7, .7); g.caja(B, HD, L + 1.9, z, .9, .15, .9); g.pon(new THREE.SphereGeometry(.24, 8, 6), '#fff2d2', HD, L + 2.25, z, 0, 1); for (let k = 1; k < 12; k++) g.caja('#2a2620', HD, L + .2, z + k * .333, .05, 1.35, .05); g.caja('#2a2620', HD, L + 1.45, z + 2, .06, .06, 4); }
  const almena = (x, z, r, y, n, f, s = .75) => { for (let k = 0; k < n; k++) { const q = k / n * PI * 2; g.caja(f, x + Math.cos(q) * r, y, z + Math.sin(q) * r, .5, s, PI * r / n * 1.15, -q); g.caja(B, x + Math.cos(q) * r, y + s, z + Math.sin(q) * r, .56, .1, PI * r / n * 1.2, -q); } };
  // cuerpo central con balcón almenado y doble escalera
  g.caja(O, HD - 11.2, L, 0, 4, 10.6, 15); g.caja(B, HD - 11.2, L + 10.6, 0, 4.4, .3, 15.4); for (let k = 0; k < 9; k++) g.caja(O, HD - 9.5, L + 10.9, -6.6 + k * 1.65, .6, .9, .9); for (const s of [-1, 1]) { g.cil(O, HD - 10, L, s * 7.6, 1.7, 11.6, 1.7, 14); g.cil(B, HD - 10, L + 11, s * 7.6, 1.95, .3, 1.95, 14); almena(HD - 10, s * 7.6, 1.6, L + 11.6, 7, O); for (let k = 0; k < 12; k++) g.caja(B, HD - 7.6, L, s * (2 + k * .55), 2, 4.4 - k * .36, .56); }
  g.caja('#3a2a1e', HD - 9.1, L + 4.6, 0, .2, 3.6, 2.2, 0, .5); g.caja(B, HD - 7.7, L + 4.2, 0, 3, .3, 4.4); for (const z of [-4.4, 4.4]) for (const y of [1, 5.4]) { g.caja(B, HD - 9.15, L + y - .15, z, .16, 2.5, 1.7); g.caja(V, HD - 9.1, L + y, z, .2, 2.2, 1.3, 0, .6); }
  g.cil(O, HD - 1.5, -9, 0, 5, L + 9, 5, 28); g.cil(B, HD - 1.5, L, 0, 5.15, .22, 5.15, 28); almena(HD - 1.5, 0, 4.8, L + .2, 15, O, 1); g.cil('#c9c9c4', HD - 11, L + 11, 3, .06, 7, .05, 6); g.caja('#12307c', HD - 11, L + 17, 4.2, .04, .3, 2.2); g.caja('#ffffff', HD - 11, L + 16.7, 4.2, .04, .3, 2.2); g.caja('#ce1126', HD - 11, L + 16.1, 4.2, .04, .6, 2.2); g.caja('#ffffff', HD - 11, L + 15.8, 4.2, .04, .3, 2.2); g.caja('#12307c', HD - 11, L + 15.5, 4.2, .04, .3, 2.2);
  // torreones de las esquinas sobre la Calle 17, con repello gastado
  for (const [x, z] of [[901.6, 31.2], [896.4, 134.4]]) { const y = altura(x, z); g.mt.makeTranslation(x, 0, z); g.cil(O, 0, y - 1.5, 0, 3, 4, 2.95, 20); g.cil('#d6cdb6', 0, y + 2.5, 0, 2.95, 5.2, 2.9, 20); g.cil('#8f8672', 0, y + 7.7, 0, 2.9, 1.1, 3.7, 20); g.cil('#857c69', 0, y + 8.8, 0, 3.7, .9, 3.7, 20); for (let k = 0; k < 16; k++) { const q = k / 16 * PI * 2; g.caja('#7d7462', Math.cos(q) * 3.3, y + 9.7, Math.sin(q) * 3.3, .7, .7, .75, -q); if (k % 4 === 0) g.caja('#2e2a24', Math.cos(q) * 2.9, y + 5.5, Math.sin(q) * 2.9, .2, 1.1, .3, -q); } }
  const m = new THREE.Mesh(g.geo(), material({ emi: true, frag: 'diffuseColor.rgb*=.88+.2*ru(vec2(vW.x+vW.z,vW.y*.5)*.8);altoLuz=smoothstep(14.,-2.,vW.y);', final: 'outgoingLight+=diffuseColor.rgb*vec3(1.,.8,.5)*uNoche*.28*smoothstep(12.,-4.,vW.y);' })); m.castShadow = m.receiveShadow = true; escena.add(m);
}
