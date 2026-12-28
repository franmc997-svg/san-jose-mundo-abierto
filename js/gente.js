// Personas: cuerpo articulado (rodillas y codos), variedad de ropa y pelo, y peatones con conducta propia.
import * as THREE from 'three';
import { M, U, Malla, lim, giro, altura, enTramo, material } from './base.js';
import { edificioEn } from './edificios.js';
import { autos } from './transito.js';
import { HUMANO } from './escala.js';
const PI = Math.PI, el = l => l[Math.random() * l.length | 0];
const PIEL = ['#e8b996', '#c98d63', '#a56d45', '#7c4e31', '#d9a27c'], ROPA = ['#c43c35', '#2f5d8c', '#f0ede4', '#2b2d33', '#e2b23a', '#5d8f6b', '#8a5a83', '#d97b4a', '#7fa6bd', '#b9c3c9', '#35524a'], PANT = ['#2a3448', '#3a3a3d', '#6b5f4c', '#20222a', '#5a6880', '#8a7a62'], PELO = ['#1b1512', '#3a261a', '#5e4129', '#8c8a88', '#241a16'], VIVO = ['#c43c35', '#2f5d8c', '#1f1f24', '#e2b23a', '#3f7a5a'];
// ---------- piezas; el color de cada persona multiplica al del vértice
const PZ = {}; function piezas(q = 1) {
  if (PZ[q]) return PZ[q]; const D = v => Math.max(3, Math.round(v * q)); const hueso = (g, r1, r2, l, c = '#fff') => { g.pon(new THREE.CylinderGeometry(r1, r2, l, D(10), 1, true), c, 0, -l / 2, 0); g.pon(new THREE.SphereGeometry(r1, D(10), D(6)), c, 0, 0, 0); g.pon(new THREE.SphereGeometry(r2, D(10), D(6)), c, 0, -l, 0); return g; }, torno = (p, n = 16) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), D(n)), N = () => new Malla();
  const torso = N(); torso.pon(torno([[.001, -.03], [.13, -.02], [.142, .04], [.134, .14], [.15, .28], [.168, .4], [.155, .47], [.1, .515], [.058, .535], [.001, .54]]), '#fff', 0, 0, 0, 0, 0, .74, 1, 1.18); torso.pon(new THREE.TorusGeometry(.066, .013, D(5), D(14)).rotateX(PI / 2), '#cfcfcf', .008, .528, 0);
  const cadera = N(); cadera.pon(torno([[.001, -.14], [.09, -.13], [.142, -.05], [.146, .02], [.134, .06], [.001, .065]]), '#fff', 0, 0, 0, 0, 0, .8, 1, 1.14); cadera.pon(torno([[.146, 0], [.15, .012], [.146, .03]]), '#3a3026', 0, .02, 0, 0, 0, .8, 1, 1.14);
  const falda = N(); falda.pon(torno([[.135, .06], [.16, -.05], [.2, -.3], [.215, -.42]]), '#fff', 0, 0, 0, 0, 0, .86, 1, 1.08);
  const cabeza = N(); cabeza.cil('#e9e2dc', -.008, -.13, 0, .05, .12, .046, 10); cabeza.pon(new THREE.SphereGeometry(.112, D(18), D(14)), '#fff', 0, .06, 0, 0, 0, 1, 1.18, .88); cabeza.pon(new THREE.SphereGeometry(.07, D(12), D(8)), '#fff', .038, -.022, 0, 0, 0, 1, .8, .95); cabeza.pon(new THREE.ConeGeometry(.018, .045, 6), '#f3e4da', .115, .045, 0, 0, 0, 1, 1, 1, 0, -.35);
  for (const s of [-1, 1]) { cabeza.pon(new THREE.SphereGeometry(.024, D(8), D(6)), '#f0dcd0', -.005, .05, s * .1, 0, 0, .7, 1.2, .5); cabeza.pon(new THREE.SphereGeometry(.0165, D(8), D(6)), '#ffffff', .096, .073, s * .038, 0, .12, .6, .75, 1.1); cabeza.pon(new THREE.SphereGeometry(.009, D(6), D(5)), '#17110e', .1055, .073, s * .038); cabeza.caja('#4a372c', .1, .094, s * .038, .012, .008, .042); } cabeza.caja('#b56a5c', .104, -.012, 0, .012, .009, .045);
  const corto = N(); corto.pon(new THREE.SphereGeometry(.122, D(16), D(10), 0, PI * 2, 0, PI * .5), '#fff', -.012, .082, 0, 0, 0, 1, 1.02, .93, 0, .26); corto.pon(new THREE.SphereGeometry(.112, D(12), D(8)), '#e8e8e8', -.03, .045, 0, 0, 0, .9, .85, .98);
  const largo = N(); largo.pon(new THREE.SphereGeometry(.126, D(16), D(10), 0, PI * 2, 0, PI * .52), '#fff', -.012, .08, 0, 0, 0, 1, 1.05, .96, 0, .2); largo.pon(new THREE.CapsuleGeometry(.088, .17, D(4), D(12)), '#e6e6e6', -.052, -.03, 0, 0, 0, .66, 1, 1.22);
  const gorra = N(); gorra.pon(new THREE.SphereGeometry(.127, D(16), D(9), 0, PI * 2, 0, PI * .5), '#fff', -.006, .088, 0, 0, 0, 1, .92, .93); gorra.pon(new THREE.CylinderGeometry(.09, .09, .012, D(14), 1, false, 0, PI), '#d5d5d5', .09, .096, 0, 0, 0, 1.15, 1, .95); gorra.pon(new THREE.SphereGeometry(.112, D(12), D(8)), '#3a2a20', -.03, .035, 0, 0, 0, .86, .8, .95);
  const muslo = hueso(N(), .078, .056, .43), pierna = hueso(N(), .055, .039, .4), zapato = N(); zapato.pon(new THREE.SphereGeometry(.058, D(12), D(8)), '#fff', .05, -.425, 0, 0, 0, 2.05, .82, .86); zapato.caja('#d9d9d9', .05, -.478, 0, .235, .028, .096); zapato.pon(new THREE.CylinderGeometry(.045, .05, .07, D(10)), '#fff', -.012, -.4, 0);
  const manga = hueso(N(), .057, .05, .19), brazo = hueso(N(), .042, .037, .27), ante = hueso(N(), .037, .027, .24); ante.pon(new THREE.SphereGeometry(.04, D(10), D(8)), '#fff', .008, -.285, 0, 0, 0, .75, 1.3, .6); ante.pon(new THREE.CapsuleGeometry(.011, .035, D(3), D(6)), '#fff', .034, -.27, 0, 0, 0, 1, 1, 1, 0, .5);
  const mochila = N(); mochila.pon(new THREE.CapsuleGeometry(.12, .2, D(4), D(12)), '#fff', -.17, .24, 0, 0, 0, .68, 1, 1.05); mochila.pon(new THREE.CapsuleGeometry(.075, .07, D(4), D(10)), '#c9c9c9', -.24, .17, 0, 0, 0, .6, 1, 1.2); for (const s of [-1, 1]) mochila.pon(new THREE.TorusGeometry(.15, .014, D(5), D(14), PI), '#8d8d8d', 0, .33, s * .11, 0, 0, .9, 1, 1);
  const sombrilla = N(); sombrilla.pon(new THREE.ConeGeometry(.56, .24, 10, 1, true), '#fff', 0, .62, 0); sombrilla.cil('#444', 0, -.12, 0, .009, .82, .009, 5);
  return PZ[q] = Object.fromEntries(Object.entries({ torso, cadera, falda, cabeza, corto, largo, gorra, muslo, pierna, zapato, manga, brazo, ante, mochila, sombrilla }).map(([k, g]) => { const o = g.geo(); o.deleteAttribute('aEmi'); return [k, o]; }));
}
// ---------- postura: ángulos de cada articulación según la marcha
const pose = { m: [0, 0], r: [0, 0], h: [0, 0], c: [0, 0], y: 0, inc: 0, tor: 0, cab: 0 };
export function postura(f, v, aire, modo, t) {
  const p = pose, co = lim((v - 2.4) / 2.2, 0, 1), k = lim(v / .9, 0, 1), A = k * (.4 + .36 * co + Math.min(v, 2) * .04), s = Math.sin(f), c = Math.cos(f);
  p.m[0] = A * s + .1 * co; p.m[1] = -A * s + .1 * co; p.r[0] = -k * (.1 + (.75 + .75 * co) * Math.max(0, c) ** 1.4 + .25 * co); p.r[1] = -k * (.1 + (.75 + .75 * co) * Math.max(0, -c) ** 1.4 + .25 * co); p.h[0] = -A * .85 * s; p.h[1] = A * .85 * s; p.c[0] = .16 + k * .16 + co * 1.15 + Math.max(0, -s) * A * .5; p.c[1] = .16 + k * .16 + co * 1.15 + Math.max(0, s) * A * .5;
  p.y = -A * A * .2 * s * s + co * .035 * Math.abs(c); p.inc = -(.025 * k + .15 * co); p.tor = A * .22 * s; p.cab = 0;
  if (k < .3 && !aire) { const o = Math.sin(t * 1.6) * .012; p.h[0] += o; p.h[1] -= o; p.y += o * .12; if (modo === 1) { p.h[1] = .55; p.c[1] = 1.75; p.cab = -.32; } if (modo === 2) { const g = Math.sin(t * 2.3), q = Math.sin(t * .7) > 0; p.h[+q] = .3 + g * .13; p.c[+q] = 1.15 + Math.sin(t * 3.1) * .3; p.cab = Math.sin(t * .9) * .05; } if (modo === 3) { p.h[0] = -.12; p.h[1] = -.12; p.c[0] = p.c[1] = .55; } }
  if (modo === 4) { p.h[1] = .5; p.c[1] = 1.75; } if (aire) { p.m[0] = .75; p.m[1] = -.2; p.r[0] = -1.15; p.r[1] = -.7; p.h[0] = -.7; p.h[1] = .9; p.c[0] = p.c[1] = .8; p.inc = -.1; }
  return p;
}
const B = new THREE.Matrix4(), X = new THREE.Matrix4(), Y = new THREE.Matrix4(), Z = new THREE.Matrix4(), T = new THREE.Matrix4(), gz = (o, x, y, z, a, ry = 0) => { o.makeRotationZ(a); if (ry) o.premultiply(T.makeRotationY(ry)); return o.setPosition(x, y, z); };
export function arma(base, p, pon) {               // recorre el esqueleto y entrega la matriz de cada pieza
  pon('cadera', 0, gz(X, 0, .93 + p.y, 0, p.inc * .4).premultiply(base)); Y.multiplyMatrices(base, gz(X, 0, .955 + p.y, 0, p.inc, -p.tor)); pon('torso', 0, Y); pon('mochila', 0, Y); Z.multiplyMatrices(Y, gz(X, .012, .625, 0, p.cab - p.inc * .7, p.tor)); pon('cabeza', 0, Z); pon('pelo', 0, Z);
  for (const k of [0, 1]) { const s = k ? 1 : -1; Z.multiplyMatrices(Y, gz(X, 0, .455, s * .19, p.h[k])); if (true) { T.makeRotationX(-s * .1); Z.multiply(T); } pon('manga', k, Z); pon('brazo', k, Z); Z.multiply(gz(X, 0, -.27, 0, p.c[k])); pon('ante', k, Z); }
  for (const k of [0, 1]) { const s = k ? 1 : -1; Z.multiplyMatrices(base, gz(X, 0, .9 + p.y, s * .083, p.m[k])); pon('muslo', k, Z); Z.multiply(gz(X, 0, -.43, 0, p.r[k])); pon('pierna', k, Z); pon('zapato', k, Z); }
}
// ---------- persona individual (jugador y pasajero)
export function creaPersona(escena, ropa = '#f0ede4', pant = '#2a3448', { piel = PIEL[1], pelo = PELO[0], estilo = 'corto', mochila = null, zapato = '#e9e7e1' } = {}) {
  const P = piezas(), g = new THREE.Group(), col = { torso: ropa, manga: ropa, cadera: pant, muslo: pant, pierna: pant, zapato, cabeza: piel, brazo: piel, ante: piel, pelo, mochila }, ms = {}, mk = (k, i) => { const m = new THREE.Mesh(P[k === 'pelo' ? estilo : k], material({ frag: 'altoLuz=.9;' })); m.material.color.set(col[k]); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; g.add(m); ms[k + i] = m; };
  for (const k of ['torso', 'cadera', 'cabeza', 'pelo', ...(mochila ? ['mochila'] : [])]) mk(k, 0); for (const k of ['muslo', 'pierna', 'zapato', 'manga', 'brazo', 'ante']) for (const i of [0, 1]) mk(k, i); escena.add(g); const I = new THREE.Matrix4(), o = { g, anda(f, v, aire, modo = 0) { arma(I, postura(f, v, aire, modo, U.uTiempo.value), (k, i, m) => { const q = ms[k + i]; if (q) { q.matrix.copy(m); q.matrixWorldNeedsUpdate = true; } }); } }; o.anda(0, 0, false); return o;
}
// ---------- peatones
// Estatura con distribución normal según la biblioteca de escala; devuelve el factor sobre la malla.
const estatura = falda => { const [m, d] = falda || Math.random() < .4 ? HUMANO.mujer : HUMANO.hombre, z = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * PI * Math.random()); return (m + d * lim(z, -2, 2)) / HUMANO.modelo; };
export const gente = []; let IM;
const SIM = ['torso', 'cadera', 'falda', 'cabeza', 'corto', 'largo', 'gorra', 'mochila', 'sombrilla'], DOB = ['muslo', 'pierna', 'zapato', 'manga', 'brazo', 'ante'], cero = new THREE.Matrix4().makeScale(0, 0, 0);
export function creaGente(escena, n) {
  const P = piezas(.5), mat = material({ frag: 'altoLuz=.9;' }), c = new THREE.Color(), im = (k, q) => { const m = new THREE.InstancedMesh(P[k], mat, n * q); m.castShadow = !/zapato|manga|ante|gorra|corto/.test(k); m.frustumCulled = false; escena.add(m); return m; }; IM = {}; for (const k of SIM) IM[k] = im(k, 1); for (const k of DOB) IM[k] = im(k, 2); IM.sombrilla.material = IM.falda.material = material({ side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) { const piel = el(PIEL), pant = el(PANT), ropa = el(ROPA), falda = Math.random() < .16, estilo = falda || Math.random() < .3 ? 'largo' : Math.random() < .22 ? 'gorra' : 'corto', manga = Math.random() < .3, pelo = el(PELO); gente.push({ s: null, v: 1.05 + Math.random() * .55, f: Math.random() * 6, e: estatura(falda), g: .92 + Math.random() * .22, x: 0, z: 0, a: 0, vx: 0, vz: 0, falda, estilo, mochila: Math.random() < .28, sombrilla: Math.random() < .55, modo: 0, cruce: 0, quieto: 0 });
    const t = { torso: ropa, manga: ropa, brazo: manga ? ropa : piel, ante: piel, cadera: pant, falda: pant, muslo: falda ? piel : pant, pierna: falda ? piel : pant, zapato: el(['#e9e7e1', '#1d1c1c', '#4b3426', '#8f2f2c']), cabeza: piel, corto: pelo, largo: pelo, gorra: el(VIVO), mochila: el(VIVO), sombrilla: el(VIVO) }; for (const k of SIM) IM[k].setColorAt(i, c.set(t[k])); for (const k of DOB) for (const q of [0, 1]) IM[k].setColorAt(i * 2 + q, c.set(t[k])); }
}
const lado = (p, s) => { p.off = s.c >= 8 ? (Math.random() - .5) * s.w * .7 : p.lado * (s.w / 2 + .75 + Math.random() * .7); };
const meta = (p, d, o) => { enTramo(p.s, p.dir > 0 ? d : p.s.L - d, o); o.x -= Math.sin(o.a) * p.off; o.z += Math.cos(o.a) * p.off; return o; };
const via = s => s.c > 0 && s.c < 10 && s.c !== 7;
function nace(p, x, z, primero) {
  const o = {}; for (let k = 0; k < 6; k++) { const q = Math.random() * PI * 2, d = primero ? 6 + Math.random() * 110 : 60 + Math.random() * 80, l = M.rc.busca(x + Math.cos(q) * d, z + Math.sin(q) * d).filter(s => via(s) && s.L > 8); if (!l.length) continue; const b = l.filter(s => s.c === 8), s = b.length && Math.random() < .7 ? el(b) : el(l); p.s = s; p.dir = Math.random() < .5 ? 1 : -1; p.lado = Math.random() < .5 ? 1 : -1; p.d = Math.random() * s.L; lado(p, s); meta(p, p.d, o); if (Math.hypot(o.x - x, o.z - z) > 148 || edificioEn(o.x, o.z)) { p.s = null; continue; } Object.assign(p, { x: o.x, z: o.z, a: o.a + (p.dir > 0 ? 0 : PI), vx: 0, vz: 0, y: altura(o.x, o.z), modo: 0, cruce: 0, quieto: 0, atas: 0, par: null });
    if (Math.random() < .2) { p.quieto = 15 + Math.random() * 60; p.modo = el([1, 1, 2, 3]); if (p.modo === 2) { const w = gente.find(e => e !== p && e.s && !e.quieto && !e.cruce && Math.hypot(e.x - x, e.z - z) > (primero ? 4 : 45)); if (w) { const nx = p.x + Math.cos(p.a) * .95, nz = p.z + Math.sin(p.a) * .95; if (!edificioEn(nx, nz)) { Object.assign(w, { s: p.s, dir: p.dir, d: p.d, off: p.off, x: nx, z: nz, y: altura(nx, nz), a: p.a + PI, vx: 0, vz: 0, quieto: p.quieto, modo: 2, cruce: 0 }); } } else p.modo = 1; } } return true; } return false;
}
export function alarma(x, z, r = 14) { for (const p of gente) if (p.s && Math.hypot(p.x - x, p.z - z) < r) { p.prisa = 2.5; if (p.quieto) { p.quieto = 0; p.modo = 0; } } }   // la bocina apura
const E = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), EU = new THREE.Euler();
export function mueveGente(dt, x, z, jug, primero) {
  const o = {}, noche = U.uNoche.value > .6, moja = U.uMojado.value > .35, t = U.uTiempo.value; let nac = 0;
  gente.forEach((p, i) => {
    if (noche && i % 2 && !primero) { if (p.s || !p.oc) oculta(i); p.oc = 1; p.s = null; return; } if (!p.s || Math.hypot(p.x - x, p.z - z) > 150) { p.s = null; if (primero || nac++ < 3) nace(p, x, z, primero); if (!p.s) { oculta(i); p.oc = 1; return; } } p.oc = 0;
    let vq = p.v * (moja && !p.sombrilla ? 1.9 : 1) * (p.prisa > 0 ? 2 : 1), dx = 0, dz = 0; p.prisa = (p.prisa || 0) - dt; p.cruce = Math.max(0, p.cruce - dt);
    if (p.quieto > 0) { p.quieto -= dt * (moja ? 6 : 1); vq = 0; if (p.quieto <= 0) p.modo = 0; }
    else {
      const res = p.s.L - p.d, n = p.dir > 0 ? p.s.b : p.s.a;
      if (res < 1.2 && !p.ok && M.grado[n] > 2) {   // esquina: mira a los lados antes de cruzar
        const viene = autos.some(a => { if (!a.s || a.v < 1.3) return false; const ax = p.x - a.x, az = p.z - a.z, u = ax * Math.cos(a.a) + az * Math.sin(a.a), w = Math.abs(az * Math.cos(a.a) - ax * Math.sin(a.a)); return u > -2 && u < 6 + a.v * 2.2 && w < 9; }); p.esp = (p.esp || 0) + dt; if (viene && p.esp < 14) vq = 0; else { p.ok = 1; p.esp = 0; p.cruce = 9; }
      }
      if (vq) { meta(p, p.d, o); if (Math.hypot(o.x - p.x, o.z - p.z) < 3.2) p.d += vq * dt; if (p.d >= p.s.L) { const l = M.sal[n].filter(via), s = l.length > 1 ? el(l.filter(q => q !== p.s)) : p.s; p.dir = s.a === n ? 1 : -1; if (s !== p.s) { p.s = s; lado(p, s); } else p.off = -p.off; p.d = 0; p.ok = 0; } if (p.cruce && p.d > 9 && p.s.L - p.d > 3) p.cruce = 0; meta(p, Math.min(p.d + .9, p.s.L), o); dx = o.x - p.x; dz = o.z - p.z; const m = Math.hypot(dx, dz) || 1; dx = dx / m * vq; dz = dz / m * vq; }
    }
    // espacio personal: otros peatones, jugador, troncos
    for (let k = 0; k < gente.length; k++) if (k !== i) { const b = gente[k]; if (!b.s) continue; const ex = p.x - b.x, ez = p.z - b.z, d2 = ex * ex + ez * ez; if (d2 > .8 || d2 < 1e-4) continue; const d = Math.sqrt(d2), f = (.9 - d) * (p.quieto > 0 ? .6 : 2.6), sg = dx * ez - dz * ex > 0 ? 1 : -1; dx += ex / d * f - dz * .25 * sg; dz += ez / d * f + dx * .25 * sg; }
    for (const b of M.troncos.busca(p.x, p.z)) { const ex = p.x - b.x, ez = p.z - b.z, d = Math.hypot(ex, ez), r = b.r + .55; if (d < r && d > .01) { dx += ex / d * (r - d) * 6 - ez / d * .5; dz += ez / d * (r - d) * 6 + ex / d * .5; } }
    const jx = p.x - jug.x, jz = p.z - jug.z, dj = Math.hypot(jx, jz), al = jug.r + .55 + jug.v * .85; let corre = 0;
    if (dj < al && dj > .01) { const u = jx * jug.dx + jz * jug.dz, w = -jug.dz * jx + jug.dx * jz; if (jug.v > 2.6) { if (u > -2 && Math.abs(w) < jug.r + 1.5) { const q = w > 0 ? 1 : -1, k = 4.6 + jug.v * .12; dx = -jug.dz * q * k; dz = jug.dx * q * k; corre = 1; p.quieto = 0; p.modo = 0; p.prisa = 1.2; } } else if (dj < jug.r + .6) { dx += jx / dj * 1.8; dz += jz / dj * 1.8; } }
    const f = 1 - Math.exp(-dt * (corre ? 14 : 6)); p.vx += (dx - p.vx) * f; p.vz += (dz - p.vz) * f; const nx = p.x + p.vx * dt, nz = p.z + p.vz * dt, y = altura(nx, nz); if (!edificioEn(nx, nz) && y - p.y < .9) { p.x = nx; p.z = nz; p.atas = Math.max(0, (p.atas || 0) - dt); } else { p.vx *= -.2; p.vz *= -.2; if ((p.atas = (p.atas || 0) + dt * 2) > 2.5) { p.atas = 0; p.dir *= -1; p.d = p.s.L - p.d; p.ok = 0; } }
    const vv = Math.hypot(p.vx, p.vz); if (vv > .25) p.a += giro(p.a, Math.atan2(p.vz, p.vx)) * (1 - Math.exp(-dt * 8)); p.f += dt * PI * vv / (.45 + .25 * vv); const yy = altura(p.x, p.z); p.y += (yy - p.y) * (Math.abs(yy - p.y) > 1.2 ? 1 : 1 - Math.exp(-dt * 16));
    const e = p.e, som = moja && p.sombrilla; Q.setFromEuler(EU.set(0, -p.a, 0)); B.compose(E.set(p.x, p.y, p.z), Q, S.set(e, e, e * p.g)); const q = postura(p.f, vv, false, som ? 4 : p.quieto > 0 ? p.modo : 0, t + i * 1.7); arma(B, q, (k, j, m) => { if (k === 'pelo') { for (const h of ['corto', 'largo', 'gorra']) IM[h].setMatrixAt(i, h === p.estilo ? m : cero); } else if (k === 'mochila') IM.mochila.setMatrixAt(i, p.mochila ? m : cero); else if (IM[k].count === gente.length) IM[k].setMatrixAt(i, m); else IM[k].setMatrixAt(i * 2 + j, m); }); IM.falda.setMatrixAt(i, p.falda ? gz(X, 0, .93 + q.y, 0, 0).premultiply(B) : cero); IM.sombrilla.setMatrixAt(i, som ? gz(X, .3, 1.42, .16, -.08).premultiply(B) : cero);
  }); for (const k in IM) IM[k].instanceMatrix.needsUpdate = true;
}
function oculta(i) { for (const k of SIM) IM[k].setMatrixAt(i, cero); for (const k of DOB) { IM[k].setMatrixAt(i * 2, cero); IM[k].setMatrixAt(i * 2 + 1, cero); } }
