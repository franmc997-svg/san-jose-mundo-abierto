// Lo que llena la ciudad: árboles, postes con cables, semáforos, vehículos, tránsito y peatones.
import * as THREE from 'three';
import { M, U, Malla, azar, lim, mez, giro, altura, enTramo, material, dentro, caja2, Rejilla } from './base.js';
import { edificioEn } from './edificios.js';
const PI = Math.PI, mv = new THREE.Vector3(), mq = new THREE.Quaternion(), ms = new THREE.Vector3(), eu = new THREE.Euler(), mm = new THREE.Matrix4();
const pone = (im, i, x, y, z, ry, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => { mq.setFromEuler(eu.set(rx, ry, rz, 'YXZ')); im.setMatrixAt(i, mm.compose(mv.set(x, y, z), mq, ms.set(sx, sy, sz))); };

// ---------- árboles
const celdas = [];
export function creaArboles(escena) {
  const r = azar(4), bola = (g, c, x, y, z, s, ey = .8) => { const o = new THREE.IcosahedronGeometry(s, 1), p = o.attributes.position; const q = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); if (!q.has(k)) q.set(k, .88 + r() * .24); const f = q.get(k); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * ey, p.getZ(i) * f); } const N = o.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.y += .25; v.normalize(); N.setXYZ(i, v.x, v.y, v.z); } g.pon(o, c, x, y, z); };
  const copa = (c1, c2, alto) => { const g = new Malla(); g.cil('#6b5642', 0, -.5, 0, .32, 4.4, .2, 6); bola(g, c1, 0, 5.7, 0, 2.2, alto); for (let i = 0; i < 6; i++) { const a = i * 1.05 + r() * .5, d = 1.6 + r() * .7; bola(g, i % 2 ? c1 : c2, Math.cos(a) * d, 4.5 + r() * 1.1, Math.sin(a) * d, 1.25 + r() * .5, alto); } for (let i = 0; i < 3; i++) g.pon(new THREE.CylinderGeometry(.06, .13, 2.4, 5), '#6b5642', Math.cos(i * 2.1) * .7, 3.9, Math.sin(i * 2.1) * .7, -i * 2.1, 0, 1, 1, 1, 0, -.6); return g; };
  const palma = new Malla(); palma.cil('#9a8a72', 0, -.5, 0, .26, 7.6, .17, 7); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; for (const [d, y, l, t] of [[.9, 7.35, 1.9, .25], [2.4, 7.2, 1.7, -.45]]) palma.pon(new THREE.BoxGeometry(l, .05, .5), i % 2 ? '#4f7a34' : '#5f8c3c', Math.cos(a) * d, y, Math.sin(a) * d, -a, 0, 1, 1, 1, 0, t); }
  const cip = new Malla(); cip.cil('#5d4a38', 0, -.5, 0, .25, 2, .2, 6); for (let i = 0; i < 4; i++) cip.pon(new THREE.ConeGeometry(1.7 - i * .33, 3, 7), i % 2 ? '#2f5a35' : '#376640', 0, 2.4 + i * 1.7, 0, i);
  const G = [copa('#435f2c', '#567338', .8), palma, copa('#d793a8', '#e4aebd', .75), copa('#d8a81e', '#e8c043', .75), cip].map(g => g.geo()), mat = material({ emi: true, frag: '{vec3 h=vW*vec3(1.,1.3,1.);float n=ru(h.xz*3.1+h.y*2.3)*.55+ru(h.xy*7.+h.z*5.)*.45;n=mix(.5,n,smoothstep(130.,20.,length(vW-cameraPosition)));diffuseColor.rgb*=.5+n;}altoLuz=.35;' });
  const T = 260, m = new Map(); M.troncos = new Rejilla(12);
  for (const [x, z, e, t] of M.arboles) { const k = Math.floor(x / 10 / T) + ',' + Math.floor(z / 10 / T) + ',' + e; (m.get(k) || m.set(k, []).get(k)).push([x / 10, z / 10, t / 10]); }
  const c = new THREE.Color(); for (const [k, l] of m) {
    const e = +k.split(',')[2], im = new THREE.InstancedMesh(G[e], mat, l.length); l.forEach(([x, z, t], i) => { const y = altura(x, z), s = .62 + (t - .7) * .75; pone(im, i, x, y, z, r() * 6.28, s, s * (.9 + r() * .3), s); const v = .85 + r() * .3; im.setColorAt(i, c.setRGB(v, v * (.95 + r() * .1), v * .95)); M.troncos.mete({ x, z, r: .35 }, x - 1.5, z - 1.5, x + 1.5, z + 1.5); });
    im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); escena.add(im); const [a, b] = k.split(','); celdas.push({ im, x: (+a + .5) * T, z: (+b + .5) * T });
  } M.arboles = null;
}
// ---------- postes, cables y luminarias
export function creaPostes(escena) {
  const m = new Map(), T = 400, cab = new Map(), p = new Malla(); p.cil('#a39d92', 0, -.4, 0, .15, 9.4, .1, 6); p.caja('#7b6a55', 0, 8.3, 0, .12, .12, 2); p.caja('#8f8b84', 0, 7.2, -1.1, .07, .07, 2.2); p.caja('#c9c7c0', 0, 7.1, -2.2, .28, .12, .7); p.caja('#fff0c8', 0, 7.04, -2.2, .2, .06, .55, 0, 1); p.cil('#8c8f90', .3, 6.6, .25, .24, .9, .24, 8);
  // rumbo a: la calle queda hacia (sin a, -cos a)
  for (const f of M.postes) { let ant = null; for (let i = 0; i < f.length; i += 3) { const x = f[i] / 10, z = f[i + 1] / 10, a = f[i + 2] / 100, y = altura(x, z), k = Math.floor(x / T) + ',' + Math.floor(z / T); (m.get(k) || m.set(k, []).get(k)).push([x, y, z, a]); M.troncos.mete({ x, z, r: .2 }, x - 1, z - 1, x + 1, z + 1);
    if (ant && Math.hypot(x - ant[0], z - ant[2]) < 48) { const L = cab.get(k) || cab.set(k, []).get(k); for (const [o, h, c] of [[-.8, 8.45, .5], [0, 8.45, .55], [.8, 8.45, .5], [.1, 6.5, .8], [.15, 6.25, .95]]) { const A = [ant[0] - Math.sin(ant[3]) * o, ant[1] + h, ant[2] + Math.cos(ant[3]) * o], B = [x - Math.sin(a) * o, y + h, z + Math.cos(a) * o]; for (let q = 0; q < 6; q++) for (const t of [q / 6, (q + 1) / 6]) L.push(mez(A[0], B[0], t), mez(A[1], B[1], t) - c * 4 * t * (1 - t), mez(A[2], B[2], t)); } }
    ant = [x, y, z, a]; } }
  const g = p.geo(), mat = material({ emi: true, frag: 'altoLuz=.3;' }); for (const [k, l] of m) { const im = new THREE.InstancedMesh(g, mat, l.length); l.forEach(([x, y, z, a], i) => pone(im, i, x, y, z, -a)); im.castShadow = true; im.computeBoundingSphere(); escena.add(im); const [a, b] = k.split(','); celdas.push({ im, x: (+a + .5) * T, z: (+b + .5) * T, max: 700 }); }
  const h = new Malla(); h.cil('#23352c', 0, -.3, 0, .16, 1, .1, 8); h.cil('#23352c', 0, .5, 0, .07, 3.2, .06, 8); h.pon(new THREE.SphereGeometry(.24, 10, 8), '#fff1cf', 0, 3.9, 0, 0, 1); h.cil('#23352c', 0, 4.08, 0, .2, .12, .04, 8);
  const hl = M.faroles.filter(([x, z]) => !edificioEn(x, z)), hm = new THREE.InstancedMesh(h.geo(), mat, hl.length); hl.forEach(([x, z], i) => { pone(hm, i, x, altura(x, z), z, 0); M.troncos.mete({ x, z, r: .15 }, x - 1, z - 1, x + 1, z + 1); }); hm.castShadow = true; hm.computeBoundingSphere(); escena.add(hm);
  const lm = new THREE.LineBasicMaterial({ color: '#1c1b1a', transparent: true, opacity: .75 }); for (const [k, l] of cab) { const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); const s = new THREE.LineSegments(o, lm); escena.add(s); const [a, b] = k.split(','); celdas.push({ im: s, x: (+a + .5) * T, z: (+b + .5) * T, max: 420 }); }
}
export function visibles(x, z, lejos) { for (const c of celdas) c.im.visible = Math.hypot(c.x - x, c.z - z) < Math.min(c.max || 1e9, lejos); }
// ---------- semáforos: dos fases según el eje de la calle
const CICLO = 34; let luces;
export const fase = eje => { const t = (U.uTiempo.value + (eje ? CICLO / 2 : 0)) % CICLO; return t < 14 ? 2 : t < 16 ? 1 : 0; };
export function creaSemaforos(escena) {
  const L = [[], []], o = {}, visto = new Set(); for (const n of M.sem) for (const s of M.sal[n]) { if (s.c > 4 || s.L < 20 || s.uno && s.b !== n) continue; const lle = s.b === n, d = lle ? s.L - 5.5 : 5.5; enTramo(s, d, o); const a = lle ? o.a : o.a + PI, x = o.x - Math.sin(a) * (s.w / 2 + .5), z = o.z + Math.cos(a) * (s.w / 2 + .5), k = Math.round(x / 5) + ',' + Math.round(z / 5); if (visto.has(k) || edificioEn(x, z)) continue; visto.add(k); L[Math.abs(Math.cos(a)) > .707 ? 0 : 1].push([x, altura(x, z), z, a]); }
  const g = new Malla(); g.cil('#3b4a3c', 0, -.3, 0, .09, 4.6, .07, 7); g.caja('#d9a51d', 0, 3.4, 0, .28, 1.05, .34); for (let i = 0; i < 3; i++) g.caja('#17181a', -.15, 3.5 + i * .32, 0, .06, .26, .28);
  const T = [...L[0], ...L[1]], im = new THREE.InstancedMesh(g.geo(), material({ emi: true }), T.length); T.forEach(([x, y, z, a], i) => pone(im, i, x, y, z, -a)); im.castShadow = true; im.frustumCulled = false; escena.add(im);
  const f = new THREE.SphereGeometry(.12, 8, 6); luces = L.map(l => ['#ff2a1a', '#ffb000', '#1fe07a'].map((c, k) => { const m = new THREE.InstancedMesh(f, new THREE.MeshBasicMaterial({ color: c }), l.length); l.forEach(([x, y, z, a], i) => pone(m, i, x - Math.cos(a) * .19, y + 3.63 + (2 - k) * .32, z - Math.sin(a) * .19, 0)); m.frustumCulled = false; m.userData.c = new THREE.Color(c); escena.add(m); return m; }));
}
// ---------- vehículos
export const TIPOS = {
  sedan: { L: 4.4, W: 1.76, H: 1.45, v: 42, p: 9 }, taxi: { L: 4.4, W: 1.76, H: 1.45, v: 44, p: 10 }, hatch: { L: 3.8, W: 1.68, H: 1.5, v: 38, p: 8.5 }, suv: { L: 4.6, W: 1.88, H: 1.75, v: 42, p: 9.5 },
  pickup: { L: 5.2, W: 1.88, H: 1.78, v: 40, p: 9 }, bus: { L: 11.4, W: 2.5, H: 3.15, v: 24, p: 4.5 }, camion: { L: 7, W: 2.3, H: 3, v: 26, p: 5 }, moto: { L: 2, W: .7, H: 1.5, v: 46, p: 12 },
};
export const NOMBRE = { sedan: 'Sedán', taxi: 'Taxi rojo', hatch: 'Compacto', suv: 'Todoterreno', pickup: 'Pickup', bus: 'Bus', camion: 'Camión', moto: 'Moto' };
const PINT = ['#e9e9e6', '#c9ccce', '#2c2e31', '#7d8286', '#8f1d1f', '#1f3d6b', '#b8b2a2', '#3d5a47', '#d6d2c8'], PBUS = ['#e8e4da|#1c5fa8', '#f1c232|#b3261e', '#e8e4da|#1d7a4a', '#c93a2b|#f2efe6', '#3f86c6|#f2efe6'];
const geos = new Map(); let matAuto;
export function geoAuto(tipo, color) {
  const k = tipo + color; if (geos.has(k)) return geos.get(k);
  const g = new Malla(), t = TIPOS[tipo], { L, W, H } = t, V = '#15191d', prisma = (c, p, an, b = .05, y = 0) => { const s = new THREE.Shape(p.map(q => new THREE.Vector2(q[0], q[1]))); g.pon(new THREE.ExtrudeGeometry(s, { depth: an - 2 * b, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 1 }).translate(0, 0, -an / 2 + b), c, 0, y, 0); };
  const rueda = (x, z, r, a = .22) => { g.pon(new THREE.CylinderGeometry(r, r, a, 14), '#1a1a1b', x, r, z, 0, 0, 1, 1, 1, PI / 2); g.pon(new THREE.CylinderGeometry(r * .58, r * .58, a + .03, 8), '#9a9da0', x, r, z, 0, 0, 1, 1, 1, PI / 2); };
  const faros = (x, y, w, h = .16) => { for (const s of [-1, 1]) { g.caja('#fff6da', x, y, s * w, .08, h, .34, 0, 1); g.caja('#d11a12', -x, y, s * w, .08, h, .3, 0, .9); } };
  if (tipo === 'bus' || tipo === 'camion') {
    if (tipo === 'bus') { const [a, b] = color.split('|'); g.caja(a, 0, .45, 0, L, H - .55, W); g.caja(b, 0, .75, 0, L + .02, .5, W + .02); g.caja(V, .1, 1.5, 0, L - .5, .95, W + .03, 0, .12); g.caja(V, L / 2, 1.35, 0, .05, 1.3, W - .3); g.caja('#101010', L / 2 + .02, 2.72, 0, .05, .26, 1.5); g.caja('#ffb020', L / 2 + .04, 2.78, 0, .04, .14, 1.2, 0, 1.4); for (let i = -3; i <= 3; i++) g.caja(a, i * 1.5, 1.45, 0, .1, 1.05, W + .06); g.caja('#d9d6cf', -1, H - .1, 0, 3, .22, 1.6); }
    else { g.caja('#d9d8d2', -1, 1, 0, L - 2.1, H - 1, W); g.caja(color, L / 2 - .95, .55, 0, 1.8, 1.7, W - .1); g.caja(V, L / 2 - .2, 1.35, 0, .4, .75, W - .2); g.caja('#2b2b2b', -.3, .55, 0, L - 1, .3, W - .5); }
    faros(L / 2, .8, W / 2 - .35); for (const x of [L * .3, -L * .28]) for (const s of [-1, 1]) rueda(x, s * (W / 2 - .15), .48, .3);
  } else if (tipo === 'moto') { for (const x of [.68, -.68]) g.pon(new THREE.TorusGeometry(.26, .07, 6, 14), '#1a1a1b', x, .33, 0); g.caja('#55585c', 0, .32, 0, .6, .36, .22); g.caja(color, .18, .68, 0, .6, .24, .26, 0); g.caja('#1c1c1e', -.42, .72, 0, .7, .1, .26); g.caja('#8b8e92', .6, .45, 0, .08, .6, .1); g.caja('#2a2a2a', .5, 1.02, 0, .06, .06, .66); g.caja('#fff6da', .74, .82, 0, .08, .16, .16, 0, 1); g.caja('#d11a12', -.78, .72, 0, .05, .08, .16, 0, 1); }
  else {
    const l = L / 2, b = tipo === 'pickup' ? .82 : .74, f = tipo === 'suv' || tipo === 'pickup' ? .4 : .3, r = f + .02, arco = x => [[x + r + .06, f], [x + r * .75, f + r * .72], [x, f + r + .05], [x - r * .75, f + r * .72], [x - r - .06, f]].reverse(), ex = L * .31;
    const cap = f + b * .72, alt = f + b; prisma(color, [[-l + .05, f], ...arco(-ex), ...arco(ex), [l - .05, f], [l, f + .3], [l - .1, cap], [l * .42, alt], [-l * (tipo === 'pickup' ? .98 : tipo === 'sedan' || tipo === 'taxi' ? .8 : .97), alt], [-l, alt - .12], [-l, f + .25]], W, .07);
    const tr = tipo === 'sedan' || tipo === 'taxi' ? [-l * .72, -l * .42] : tipo === 'pickup' ? [-l * .16, -l * .1] : [-l * .93, -l * .8], de = [l * .44, l * .06];
    prisma(V, [[tr[0], alt - .04], [de[0], alt - .04], [de[1], H - .05], [tr[1], H - .05]], W - .2, .06); prisma(color, [[tr[1] - .04, H - .07], [de[1] + .06, H - .07], [de[1] - .02, H], [tr[1] + .04, H]], W - .24, .02);
    for (const x of [mez(tr[1], de[1], .5)]) prisma(color, [[x - .05, alt - .05], [x + .05, alt - .05], [x + .05, H - .04], [x - .05, H - .04]], W - .17, .02); g.caja('#222427', l - .02, f + .02, 0, .1, .2, W - .3); g.caja('#222427', -l + .02, f + .02, 0, .1, .2, W - .3); g.caja('#f3f1e6', -l - .03, f + .26, 0, .03, .14, .36);
    faros(l - .06, f + .36, W / 2 - .3); for (const s of [-1, 1]) g.caja(color, l * .36, alt + .02, s * (W / 2 + .06), .16, .13, .18);
    if (tipo === 'pickup') g.caja('#2a2c2e', -l * .58, alt - .02, 0, l * .74, .04, W - .35);
    if (tipo === 'taxi') { g.caja('#ffd21f', -.1, H, 0, .28, .16, .62, 0, 1.2); for (const s of [-1, 1]) { const o = new THREE.CircleGeometry(.3, 3); g.pon(o, '#ffd21f', -.15, f + .42, s * (W / 2 + .012), s > 0 ? 0 : PI, 0, 1, 1, 1, 0, s > 0 ? PI / 2 : PI / 2); } }
    for (const x of [ex, -ex]) for (const s of [-1, 1]) rueda(x, s * (W / 2 - .1), f + .02);
  }
  const o = g.geo(); geos.set(k, o); return o;
}
export function creaAuto(escena, tipo, color, conductor = true) {
  matAuto ||= material({ emi: true, frag: '{vec3 v=normalize(vW-cameraPosition);float br=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.);brillo+=uCielo*br*.28*(1.-uNoche*.7);}' });
  const m = new THREE.Group(), c = new THREE.Mesh(geoAuto(tipo, color), matAuto); c.castShadow = c.receiveShadow = true; m.add(c); if (tipo === 'moto') { const p = piloto(); m.add(p); m.userData.p = p; p.visible = conductor; } escena.add(m); return { tipo, color, ...TIPOS[tipo], vmax: TIPOS[tipo].v, m, x: 0, z: 0, a: 0, v: 0, vx: 0, vz: 0 };
}
let gp; function piloto() { if (!gp) { const g = new Malla(); g.pon(new THREE.BoxGeometry(.3, .6, .4), '#33485e', -.15, 1.08, 0, 0, 0, 1, 1, 1, 0, -.25); g.pon(new THREE.SphereGeometry(.17, 10, 8), '#c0332b', .02, 1.55, 0); for (const s of [-1, 1]) { g.pon(new THREE.BoxGeometry(.5, .16, .15), '#2b2f38', 0, .72, s * .2, 0, 0, 1, 1, 1, 0, -.2); g.pon(new THREE.BoxGeometry(.5, .11, .11), '#33485e', .2, 1.12, s * .24, 0, 0, 1, 1, 1, 0, -.35); } gp = g.geo(); } return new THREE.Mesh(gp, matAuto); }
export function posa(a) {   // apoya el vehículo en la pendiente
  const c = Math.cos(a.a), s = Math.sin(a.a), l = a.L * .32, h1 = altura(a.x + c * l, a.z + s * l), h2 = altura(a.x - c * l, a.z - s * l), k = a.W * .4, h3 = altura(a.x - s * k, a.z + c * k), h4 = altura(a.x + s * k, a.z - c * k);
  a.m.position.set(a.x, (h1 + h2) / 2, a.z); a.m.rotation.set((h4 - h3) / (2 * k) + (a.lad || 0), -a.a, Math.atan2(h1 - h2, 2 * l) + (a.cab || 0), 'YXZ');
}
const alAzar = () => { const r = Math.random(); return r < .3 ? 'sedan' : r < .47 ? 'taxi' : r < .62 ? 'hatch' : r < .76 ? 'suv' : r < .84 ? 'pickup' : r < .9 ? 'bus' : r < .93 ? 'camion' : 'moto'; };
export const pintura = t => t === 'taxi' ? '#c8161d' : t === 'bus' ? PBUS[Math.random() * PBUS.length | 0] : PINT[Math.random() * PINT.length | 0];
export const autos = [];
const carril = (s, dir, w) => s.uno ? (() => { const n = Math.max(1, Math.floor(s.w / 3.1)); return -s.w / 2 + (Math.min(w * n | 0, n - 1) + .5) * s.w / n; })() : s.w * .25;
function sigue(a) {
  const n = a.dir > 0 ? a.s.b : a.s.a, ops = M.sal[n].filter(s => s !== a.s && s.c < 7 && (!s.uno || s.a === n) && !(a.tipo === 'bus' && s.w < 5.5)); const o = {};
  enTramo(a.s, a.dir > 0 ? a.s.L : 0, o); const r = a.dir > 0 ? o.a : o.a + PI; let tot = 0; const pes = ops.map(s => { const ini = s.a === n; enTramo(s, ini ? 0 : s.L, o); const q = Math.abs(giro(r, ini ? o.a : o.a + PI)), p = q > 2.5 ? .01 : q < .5 ? 5 : 1.3; tot += p * (s.c < 5 ? 1.5 : .5); return p * (s.c < 5 ? 1.5 : .5); });
  if (!ops.length) { if (a.s.uno) return false; a.dir *= -1; a.d = 0; return true; }
  let t = Math.random() * tot, i = 0; while (i < ops.length - 1 && (t -= pes[i]) > 0) i++; a.s = ops[i]; a.dir = a.s.a === n ? 1 : -1; a.d = 0; a.car = carril(a.s, a.dir, a.w); return true;
}
function nace(a, x, z, min, max, vista) {
  const o = {}; for (let k = 0; k < 14; k++) { const q = Math.random() * PI * 2, d = min + Math.random() * (max - min); if (vista !== null && d < 190 && Math.cos(q - vista) > .2) continue; const l = M.rc.busca(x + Math.cos(q) * d, z + Math.sin(q) * d).filter(s => s.c < 5 && s.L > 18 && (a.tipo !== 'bus' || s.c < 4 && s.w > 6)); if (!l.length) continue;
    const s = l[Math.random() * l.length | 0]; a.s = s; a.dir = s.uno || Math.random() < .5 ? 1 : -1; a.d = Math.random() * s.L * .7; a.w = Math.random(); a.car = carril(s, a.dir, a.w); punto(a, a.d, o); if (Math.hypot(o.x - x, o.z - z) < min * .7 || autos.some(b => b !== a && b.s && Math.hypot(b.x - o.x, b.z - o.z) < 11)) continue; a.x = o.x; a.z = o.z; a.a = o.a; a.v = 5; a.esp = 0; a.m.visible = true; return true; } a.s = null; a.m.visible = false; return false;
}
function punto(a, d, o) { enTramo(a.s, a.dir > 0 ? d : a.s.L - d, o); if (a.dir < 0) o.a += PI; o.x -= Math.sin(o.a) * a.car; o.z += Math.cos(o.a) * a.car; return o; }
export function creaTransito(escena, n) { for (let i = 0; i < n; i++) { const t = alAzar(), a = creaAuto(escena, t, pintura(t)); a.m.visible = false; a.s = null; a.vc = 8 + Math.random() * 5; autos.push(a); } }
export function mueveTransito(dt, x, z, vista, obst, primero) {
  const o = {}; let nac = 0; for (const a of autos) {
    if (!a.s || Math.hypot(a.x - x, a.z - z) > 430) { if (primero || nac++ < 2) nace(a, x, z, primero ? 25 : 130, 390, primero ? null : vista); if (!a.s) continue; }
    let vq = a.vc * (a.s.c < 3 ? 1.5 : a.s.c === 4 ? .75 : 1) * (1 - U.uMojado.value * .2); const n = a.dir > 0 ? a.s.b : a.s.a, res = a.s.L - a.d;
    if (M.grado[n] > 2 && res < 16) vq = Math.min(vq, 5.5);
    if (M.sem.has(n) && a.s.L > 18) { enTramo(a.s, a.dir > 0 ? a.s.L : 0, o); const f = fase(Math.abs(Math.cos(o.a)) > .707 ? 0 : 1), r = res - 6.5 - a.L / 2; if (f < 2 && r > -2.5 && r < 26) vq = Math.min(vq, Math.max(0, r - .4) * .8); }
    const c = Math.cos(a.a), s = Math.sin(a.a), al = a.L / 2 + 2.2 + a.v * 1.25; let fr = false;
    for (const b of autos) if (b !== a && b.s) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 900) continue; const u = dx * c + dz * s, w = Math.abs(dz * c - dx * s); if (u > 0 && u - b.L / 2 < al && w < (a.W + b.W) / 2 + .25 && Math.cos(b.a - a.a) > -.3) { const g = u - b.L / 2 - a.L / 2 - 1.6; vq = Math.min(vq, Math.max(0, g * .7)); fr = true; } }
    for (const b of obst) { const dx = b.x - a.x, dz = b.z - a.z, u = dx * c + dz * s, w = Math.abs(dz * c - dx * s); if (u > 0 && u < al + b.r && w < a.W / 2 + b.r + .3) { vq = Math.min(vq, Math.max(0, (u - a.L / 2 - b.r - 1.2) * .7)); fr = true; } }
    a.esp = a.v < .4 && fr ? a.esp + dt : 0; if (a.esp > 14) { if (Math.hypot(a.x - x, a.z - z) > 70) { a.s = null; continue; } vq = 3; if (a.esp > 17) a.esp = 0; }
    a.v += lim(vq - a.v, -9 * dt, 3 * dt); a.d += a.v * dt; if (a.d >= a.s.L) { const e = a.d - a.s.L; if (!sigue(a)) { a.s = null; continue; } a.d = e; }
    punto(a, a.d + 1.5, o); const f = 1 - Math.exp(-dt * (2 + a.v * .55)); const px = a.x, pz = a.z; if (a.v > .05) { a.x += (o.x - Math.cos(o.a) * 1.5 - a.x) * f; a.z += (o.z - Math.sin(o.a) * 1.5 - a.z) * f; a.a += giro(a.a, o.a) * (1 - Math.exp(-dt * (1 + a.v * .35))); } posa(a);
  }
  if (luces) for (const e of [0, 1]) { const f = fase(e); luces[e].forEach((m, k) => m.material.color.copy(m.userData.c).multiplyScalar(k === f ? 1.6 : .12)); }
}
// ---------- vehículos estacionados en los parqueos reales
const park = new Map(); let pk, mpk = [];
export function parqueados(x, z) { return pk ? pk.cerca(x, z, 10) : []; }
export function creaParqueados(escena) {
  pk = new Rejilla(30); const cols = [], r = azar(88); for (const q of M.zonas) if (q.k === 'parqueo') { const p = q.p[0]; let L = 0, a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, d = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]); if (d > L) { L = d; a = Math.atan2(p[j + 1] - p[i + 1], p[j] - p[i]); } }
    const c = Math.cos(a), s = Math.sin(a), cx = (q.b[0] + q.b[2]) / 2, cz = (q.b[1] + q.b[3]) / 2, R = Math.min(90, Math.hypot(q.b[2] - q.b[0], q.b[3] - q.b[1]) / 2); let n = 0; for (let v = -R; v < R; v += 8.5) for (let u = -R; u < R; u += 2.8) { if (r() < .52 || n > 60) continue; const x = cx + u * c - v * s, z = cz + u * s + v * c, ok = (e, f) => dentro(p, x + e * c - f * s, z + e * s + f * c); if (!ok(1.2, 2.6) || !ok(-1.2, 2.6) || !ok(1.2, -2.6) || !ok(-1.2, -2.6) || edificioEn(x, z) || M.rc.busca(x, z).some(t => t.c < 8 && cercaTramo(t, x, z) < t.w / 2 + 2)) continue; n++; cols.push({ x, z, a: a + PI / 2 + (r() < .5 ? PI : 0), t: ['sedan', 'hatch', 'suv', 'pickup'][r() * 4 | 0], c: PINT[r() * PINT.length | 0], libre: true }); } }
  const g = new Map(); for (const o of cols) { const k = Math.floor(o.x / 500) + ',' + Math.floor(o.z / 500) + ',' + o.t + ',' + o.c; (g.get(k) || g.set(k, []).get(k)).push(o); o.L = TIPOS[o.t].L; o.W = TIPOS[o.t].W; pk.mete(o, o.x, o.z, o.x, o.z); }
  creaAuto(escena, 'sedan', PINT[0]).m.removeFromParent(); for (const [k, l] of g) { const [a, b, t, c] = k.split(','), im = new THREE.InstancedMesh(geoAuto(t, c), matAuto2 ||= material({ emi: true, frag: 'altoLuz=.8;', final: 'outgoingLight-=diffuseColor.rgb*vEmi*uNoche*1.6;' }), l.length); l.forEach((o, i) => { pone(im, i, o.x, altura(o.x, o.z), o.z, -o.a); o.im = im; o.k = i; }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); escena.add(im); celdas.push({ im, x: (+a + .5) * 500, z: (+b + .5) * 500, max: 720 }); }
}
let matAuto2;
export function quitaParqueado(o) { o.libre = false; o.im.setMatrixAt(o.k, mm.makeScale(0, 0, 0)); o.im.instanceMatrix.needsUpdate = true; }
export function cercaTramo(s, x, z) { let m = 1e9; for (let i = 2; i < s.p.length; i += 2) { const ax = s.p[i - 2], az = s.p[i - 1], dx = s.p[i] - ax, dz = s.p[i + 1] - az, t = lim(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; }
// ---------- personas
const PIEL = ['#e8b996', '#c98d63', '#a56d45', '#7c4e31', '#d9a27c'], ROPA = ['#c43c35', '#2f5d8c', '#f0ede4', '#2b2d33', '#e2b23a', '#5d8f6b', '#8a5a83', '#d97b4a', '#7fa6bd'], PANT = ['#2a3448', '#3a3a3d', '#5b5346', '#20222a', '#6d7787'], PELO = ['#1b1512', '#3a261a', '#5e4129', '#8c8a88'];
const partes = () => { const f = (w, h, d, y = -h / 2) => new THREE.CapsuleGeometry(w, h - 2 * w, 3, 8).translate(0, y, 0).scale(1, 1, d); return { torso: f(.19, .64, 1.25, 0).scale(.85, 1, 1), pierna: f(.085, .82, 1), brazo: f(.06, .62, 1), cabeza: new THREE.SphereGeometry(.135, 12, 10).scale(1, 1.15, .95), pelo: new THREE.SphereGeometry(.15, 12, 8, 0, PI * 2, 0, PI * .55).scale(1.02, 1.1, 1), zapato: new THREE.BoxGeometry(.26, .09, .11).translate(.05, -.8, 0) }; };
export function creaPersona(escena, ropa = '#f0ede4', pant = '#2a3448', piel = PIEL[1], pelo = PELO[0]) {
  const P = partes(), g = new THREE.Group(), mk = (o, c, y, z) => { const m = new THREE.Mesh(o, material({ color: false, frag: 'altoLuz=.9;' })); m.material.color.set(c); m.castShadow = true; m.position.set(0, y, z); g.add(m); return m; };
  mk(P.torso, ropa, 1.14, 0); const cab = mk(P.cabeza, piel, 1.62, 0); mk(P.pelo, pelo, 1.65, 0).rotation.z = .25; const p = [-.1, .1].map(z => { const q = mk(P.pierna, pant, .86, z), s = new THREE.Mesh(P.zapato, q.material.clone()); s.material = mk(P.zapato, '#e8e6e0', 0, 0).material; g.children.pop(); q.add(s); return q; }), b = [-.27, .27].map(z => { const m = mk(P.brazo, piel, 1.38, z * .9), s = new THREE.Mesh(new THREE.CapsuleGeometry(.078, .16, 3, 8).translate(0, -.11, 0), g.children[0].material); m.add(s); return m; }); escena.add(g);
  return { g, anda(f, v, aire) { const k = Math.min(1, v / 3) * (v > 3.6 ? 1.05 : .62), s = Math.sin(f) * k; p[0].rotation.z = aire ? .7 : s; p[1].rotation.z = aire ? -.5 : -s; b[0].rotation.z = aire ? -1.5 : -s * .9; b[1].rotation.z = aire ? 1.2 : s * .9; g.rotation.z = -Math.min(.12, v * .016); } };
}
const gente = []; let IM;
export function creaGente(escena, n) {
  const P = partes(), mat = material({ color: false, frag: 'altoLuz=.9;' }), c = new THREE.Color(), im = (g, k) => { const m = new THREE.InstancedMesh(g, mat, n * k); m.castShadow = true; m.frustumCulled = false; escena.add(m); return m; }; IM = { torso: im(P.torso, 1), cab: im(P.cabeza, 1), pelo: im(P.pelo, 1), pie: im(P.pierna, 2), bra: im(P.brazo, 2) };
  const el = a => a[Math.random() * a.length | 0]; for (let i = 0; i < n; i++) { const piel = el(PIEL), pant = el(PANT); gente.push({ s: null, v: .95 + Math.random() * .7, f: Math.random() * 6, e: .9 + Math.random() * .16, x: 0, z: 0, a: 0, des: 0 }); IM.torso.setColorAt(i, c.set(el(ROPA))); IM.cab.setColorAt(i, c.set(piel)); IM.pelo.setColorAt(i, c.set(el(PELO))); for (const k of [0, 1]) { IM.pie.setColorAt(i * 2 + k, c.set(pant)); IM.bra.setColorAt(i * 2 + k, c.set(piel)); } }
}
const lado = (p, s) => { p.off = s.c >= 8 ? (Math.random() - .5) * s.w * .7 : p.lado * (s.w / 2 + .75 + Math.random() * .7); };
export function mueveGente(dt, x, z, jug, primero) {
  const o = {}, noche = U.uNoche.value > .6; let nac = 0; gente.forEach((p, i) => {
    if (noche && i % 2 && !primero) { oculta(i); p.s = null; return; }
    if (!p.s || Math.hypot(p.x - x, p.z - z) > 150) { p.s = null; if (primero || nac++ < 3) for (let k = 0; k < 6 && !p.s; k++) { const q = Math.random() * PI * 2, d = primero ? 6 + Math.random() * 110 : 60 + Math.random() * 80, l = M.rc.busca(x + Math.cos(q) * d, z + Math.sin(q) * d).filter(s => s.c > 0 && s.c < 10 && s.c !== 7 && s.L > 8); if (!l.length) continue; const b = l.filter(s => s.c === 8), s = b.length && Math.random() < .7 ? b[Math.random() * b.length | 0] : l[Math.random() * l.length | 0]; p.s = s; p.dir = Math.random() < .5 ? 1 : -1; p.lado = Math.random() < .5 ? 1 : -1; p.d = Math.random() * s.L; lado(p, s); poner(p, o); p.x = o.x; p.z = o.z; if (Math.hypot(p.x - x, p.z - z) > 148 || edificioEn(p.x, p.z)) p.s = null; } if (!p.s) { oculta(i); return; } }
    p.d += p.v * dt; if (p.d >= p.s.L) { const n = p.dir > 0 ? p.s.b : p.s.a, l = M.sal[n].filter(s => s.c > 0 && s.c < 10 && s.c !== 7), s = l.length ? l[Math.random() * l.length | 0] : p.s; p.dir = s.a === n ? 1 : -1; if (s !== p.s) { p.s = s; lado(p, s); } p.d = 0; }
    poner(p, o); const f = 1 - Math.exp(-dt * 1.6); let vx = (o.x - p.x) * f, vz = (o.z - p.z) * f; const m = Math.hypot(vx, vz), tope = p.v * 1.8 * dt; if (m > tope) { vx *= tope / m; vz *= tope / m; }
    const dx = p.x - jug.x, dz = p.z - jug.z, dj = Math.hypot(dx, dz), al = jug.r + .5 + jug.v * .45; let cor = 0; if (dj < al && dj > .01) { cor = 1; const e = (al - dj) * (jug.v > 3 ? 7 : 2.5) * dt; const la = -jug.dz * dx + jug.dx * dz > 0 ? 1 : -1; if (jug.v > 3) { vx = -jug.dz * la * e + dx / dj * e * .5; vz = jug.dx * la * e + dz / dj * e * .5; } else { vx += dx / dj * e; vz += dz / dj * e; } }
    const nx = p.x + vx, nz = p.z + vz; if (!edificioEn(nx, nz)) { p.x = nx; p.z = nz; } const vv = Math.hypot(vx, vz) / dt; if (vv > .15) p.a += giro(p.a, Math.atan2(vz, vx)) * (1 - Math.exp(-dt * 7)); p.f += dt * (2.2 + vv * 3.4) * (vv > .15 ? 1 : 0);
    const y = altura(p.x, p.z), s = Math.sin(p.f) * Math.min(.62, vv * .42), e = p.e, ca = Math.cos(p.a), sa = Math.sin(p.a), L = (im, k, h, w, rz) => pone(im, k, p.x - sa * w * e, y + h * e, p.z + ca * w * e, -p.a, e, e, e, 0, rz);
    L(IM.torso, i, 1.14, 0, 0); L(IM.cab, i, 1.62, 0, 0); L(IM.pelo, i, 1.65, 0, .25); L(IM.pie, i * 2, .86, -.1, s); L(IM.pie, i * 2 + 1, .86, .1, -s); L(IM.bra, i * 2, 1.4, -.27, -s); L(IM.bra, i * 2 + 1, 1.4, .27, s);
  }); for (const k in IM) IM[k].instanceMatrix.needsUpdate = true;
}
function oculta(i) { mm.makeScale(0, 0, 0); IM.torso.setMatrixAt(i, mm); IM.cab.setMatrixAt(i, mm); IM.pelo.setMatrixAt(i, mm); for (const k of [0, 1]) { IM.pie.setMatrixAt(i * 2 + k, mm); IM.bra.setMatrixAt(i * 2 + k, mm); } }
function poner(p, o) { enTramo(p.s, p.dir > 0 ? p.d : p.s.L - p.d, o); if (p.s.c >= 8 || true) { o.x -= Math.sin(o.a) * p.off; o.z += Math.cos(o.a) * p.off; } }
export { gente };
