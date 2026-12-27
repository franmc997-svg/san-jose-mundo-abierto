// Lugares emblemáticos: detalle modelado a mano sobre la huella real, y fichas para el juego.
import * as THREE from 'three';
import { omiteAqui } from './democracia.js';
import { M, Malla, altura, material, caja2 } from './base.js';
// [nombre visible, nombre en los datos, ficha]
export const LUGARES = [
  ['Teatro Nacional', 'Teatro Nacional', 'Inaugurado en 1897, se pagó en buena parte con un impuesto al café.'],
  ['Catedral Metropolitana', 'Catedral Metropolitana de San José', 'Mira al Parque Central, corazón de la cuadrícula josefina.'],
  ['Parque Central', 'Parque Central de San José', 'Su gran kiosco de concreto es punto de encuentro de medio San José.'],
  ['Teatro Melico Salazar', 'Teatro Melico Salazar', 'Lleva el nombre del tenor costarricense Melico Salazar.'],
  ['Mercado Central', 'Mercado Central de San José', 'Abierto desde 1880: sodas, café, hierbas y pasillos angostos.'],
  ['Edificio de Correos', 'Correos de Costa Rica - San José', 'Edificio de 1917, sobre el bulevar de la Calle 2.'],
  ['Plaza de la Cultura', 'Plaza de la Cultura', 'Bajo la plaza está el Museo del Oro Precolombino.'],
  ['Museo del Jade', 'Museo del Jade y la Cultura Precolombina', 'El edificio evoca una piedra de jade en bruto.'],
  ['Museo Nacional', 'Museo Nacional de Costa Rica', 'Antiguo Cuartel Bellavista, donde se abolió el ejército en 1948.'],
  ['Plaza de la Democracia', 'Plaza de la Democracia y de la Abolición del Ejército', 'Gradería al pie del Cuartel Bellavista.'],
  ['Asamblea Legislativa', 'Asamblea Legislativa de la República de Costa Rica', 'Sede del Congreso desde 2020, un prisma de concreto en Cuesta de Moras.'],
  ['Parque Nacional', 'Parque Nacional', 'Guarda el Monumento Nacional, dedicado a la Campaña de 1856.'],
  ['Templo de la Música', 'Parque Morazán', 'Kiosco de 1920 en el centro del Parque Morazán.'],
  ['Parque España', 'Parque España', 'Sombra densa entre Morazán y barrio Amón.'],
  ['Casa Amarilla', 'Casa Amarilla', 'Sede de la Cancillería, donada por Andrew Carnegie.'],
  ['Antigua Aduana', 'Antigua Aduana', 'Bodega de ladrillo de finales del siglo XIX, hoy centro cultural.'],
  ['Santa Teresita', 'Parroquia Santa Teresita del Niño Jesús', 'La parroquia de barrio Aranjuez y Escalante.'],
  ['Iglesia de la Merced', 'Parroquia Nuestra Señora de La Merced', 'Neogótica, frente al Parque Braulio Carrillo.'],
  ['Iglesia de la Soledad', 'Parroquia Nuestra Señora de la Soledad', 'Al borde del Barrio Chino y el Paseo de los Estudiantes.'],
  ['Castillo del Moro', 'Castillo del Moro', 'Fantasía morisca de barrio Amón.'],
  ['Estación al Pacífico', 'Estación Pacífico', 'De aquí salía el tren eléctrico hacia Puntarenas.'],
  ['Plaza González Víquez', 'Plaza Cleto González Víquez', 'Cancha y punto de encuentro del sur de la capital.'],
  ['Torre Universal', 'Torre Universal', 'Torre corporativa al costado de La Sabana.'],
  ['Museo de Arte Costarricense', 'Museo de Arte Costarricense', 'Fue la terminal del antiguo aeropuerto de La Sabana.'],
  ['Estadio Nacional', 'Estadio Nacional de Costa Rica', 'Abrió en 2011 en La Sabana.'],
  ['Edificio del ICE', 'Instituto Costarricense de Electricidad', 'Torre icónica de Sabana Norte.'],
].map(([t, k, f]) => ({ t, k, f }));
const rect = (p, quiero) => {                 // rectángulo orientado; quiero = rumbo aproximado de la fachada
  let L = 0, a = 0; for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, d = Math.hypot(p[j] - p[i], p[j + 1] - p[i + 1]); if (d > L) { L = d; a = Math.atan2(p[j + 1] - p[i + 1], p[j] - p[i]); } }
  let m = 9; let f = a; for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2, d = Math.abs(Math.atan2(Math.sin(b - quiero), Math.cos(b - quiero))); if (d < m) { m = d; f = b; } }
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const c = Math.cos(f), s = Math.sin(f); for (let i = 0; i < p.length; i += 2) { const u = p[i] * c + p[i + 1] * s, v = -p[i] * s + p[i + 1] * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
  const u = (u0 + u1) / 2, v = (v0 + v1) / 2; return { x: u * c - v * s, z: u * s + v * c, a: f, D: u1 - u0, W: v1 - v0 };
};
const ESTADIO = { x: 0, z: 0 };
export function ubicaHitos() {
  const e = new Map(), z = new Map(); for (const r of M.edificios) if (r[2]) e.set(r[2], r[4].map(v => v / 10)); for (const r of M.zonas) if (r[1] && r[2]) { const p = r[2].map(v => v / 10), b = caja2(p); if (!z.has(r[1])) z.set(r[1], p); }
  M.huella = n => e.get(n) || z.get(n);
  for (const l of LUGARES) { const p = M.huella(l.k); if (!p) { l.falta = true; continue; } const b = caja2(p); l.x = (b[0] + b[2]) / 2; l.z = (b[1] + b[3]) / 2; l.r = Math.max(b[2] - b[0], b[3] - b[1]) / 2 + 22; }
  // cancha real del Estadio Nacional
  const b = caja2(M.huella('Estadio Nacional de Costa Rica')); let m = null; for (const r of M.zonas) if (r[0] === 'cancha') { const q = caja2(r[2].map(v => v / 10)), cx = (q[0] + q[2]) / 2, cz = (q[1] + q[3]) / 2; if (cx > b[0] && cx < b[2] && cz > b[1] && cz < b[3] && (!m || (q[2] - q[0]) * (q[3] - q[1]) > m.s)) m = { x: cx, z: cz, s: (q[2] - q[0]) * (q[3] - q[1]) }; }
  Object.assign(ESTADIO, m || { x: (b[0] + b[2]) / 2, z: (b[1] + b[3]) / 2 }); M.estadio = ESTADIO;
  M.lugares = LUGARES.filter(l => !l.falta);
}
export const omite = (x, z, n, b) => {        // el estadio se modela aparte; las casetas frente al Teatro tapan la fachada
  if (Math.hypot((x - ESTADIO.x) / 100, (z - ESTADIO.z) / 125) < 1 || omiteAqui(x, z, n)) return true;
  const t = M.huella('Teatro Nacional'), c = caja2(t); return !n && (b[2] - b[0]) * (b[3] - b[1]) < 260 && x > c[0] - 30 && x < c[0] + 6 && z > c[1] && z < c[3];
};
export function creaHitos(escena, listaE) {
  const g = new Malla(), sitio = (x, z, a, y = altura(x, z)) => g.mt.makeRotationY(-a).setPosition(x, y, z), por = n => listaE.find(e => e.n === n);
  const PI = Math.PI;
  { const e = por('Teatro Nacional'), r = rect(e.an[0], PI), W = r.W, D = r.D, P = '#ddd0b6', S = '#c9b998'; sitio(r.x, r.z, r.a, e.y0);
    g.fronton('#8d3b2a', -D * .06, 14, 0, W * .78, 5, D * .8, PI / 2); g.caja(P, D / 2 - 2, 0, 0, 5, 14.6, W * .5); g.caja(S, D / 2 - 1, 14.6, 0, 6, .7, W * .54);
    for (let i = -2; i <= 2; i++) { const z = i * W * .09; g.caja('#2b2622', D / 2 + .5, .4, z, .3, 4.6, 2.2, 0, .25); g.caja('#2b2622', D / 2 + .5, 7, z, .3, 4.8, 1.8, 0, .5); }
    for (let i = 0; i < 6; i++) { const z = (i - 2.5) * W * .09; for (const o of [-.35, .35]) g.cil('#efe6d2', D / 2 + 1.1, 6.4, z + o, .28, 6.2, .24, 10); g.caja(S, D / 2 + .9, 0, z, 1.1, 5.6, 1.2); }
    g.caja(S, D / 2 + 1, 5.6, 0, 2, .8, W * .52); g.caja(P, D / 2 + .9, 12.6, 0, 1.8, 1.4, W * .52); g.fronton(P, D / 2 - .4, 15.3, 0, W * .3, 3.4, 2.4, PI / 2);
    for (const [z, y] of [[-W * .15, 15.3], [0, 18.6], [W * .15, 15.3]]) { g.caja('#e9e4d8', D / 2 + .3, y, z, .9, .7, .9); g.cil('#efeae0', D / 2 + .3, y + .7, z, .42, 1.9, .2, 7); g.pon(new THREE.SphereGeometry(.26, 8, 6), '#efeae0', D / 2 + .3, y + 2.8, z); }
    for (let i = 0; i < 4; i++) g.caja('#c8bda6', D / 2 + 1.8 + i * .45, 0, 0, .5, .75 - i * .18, W * .5); }
  { const e = por('Catedral Metropolitana de San José'), r = rect(e.an[0], PI), W = Math.min(r.W, 34), D = r.D, P = '#efeadd'; sitio(r.x, r.z, r.a, e.y0);
    g.caja('#cfc8b8', D / 2 + 2, -6, 0, 5, 6.9, 19); for (let i = 0; i < 9; i++) g.caja('#bfb8a8', D / 2 + 4.7 + i * .4, -6, 0, .5, 6.6 - i * .4, 19); for (let i = 0; i < 6; i++) g.cil('#f7f3e8', D / 2 + 3.6, .9, (i - 2.5) * 3.2, .62, 9, .52, 14); g.caja(P, D / 2 + 2, 9.9, 0, 5, 1.5, 18.5); g.fronton(P, D / 2 + 2, 11.4, 0, 18.5, 3.8, 5, PI / 2);
    for (const s of [-1, 1]) { const z = s * W * .36; g.caja(P, D / 2 - 2.5, 0, z, 6, 17, 6); g.caja('#dcd5c4', D / 2 - 2.5, 17, z, 6.6, .6, 6.6); g.cil(P, D / 2 - 2.5, 17.6, z, 2.4, 3.6, 2.4, 8); for (let k = 0; k < 4; k++) g.caja('#3a3833', D / 2 - 2.5 + Math.cos(k * PI / 2) * 2.3, 18.2, z + Math.sin(k * PI / 2) * 2.3, 1, 2.3, 1); g.cupula('#8c9692', D / 2 - 2.5, 21.2, z, 2.6, 1.1); g.caja('#d8c06a', D / 2 - 2.5, 24, z, .16, 1.9, .16); g.caja('#d8c06a', D / 2 - 2.5, 25, z, .16, .16, 1); }
    g.caja('#3b2a1e', D / 2 + .2, .9, 0, .5, 5.4, 3, 0, .2); }
  for (const e of listaE) if (e.t === 5 && e.H > 9 && e.cumbre) {
    const r = rect(e.an[0], PI); if (r.D < r.W) Object.assign(r, rect(e.an[0], PI / 2)); const una = /Merced|Teresita|Ánimas|Lujan/.test(e.n), P = /Merced/.test(e.n) ? '#c98b63' : '#efe6d0', T = /Merced/.test(e.n) ? '#6d7b78' : '#8a4334'; sitio(r.x, r.z, r.a, e.y0); const W = Math.min(r.W, 22);
    for (const z of una ? [0] : [-W * .33, W * .33]) { const l = una ? 6 : 4.4, h = una ? 22 : 17; g.caja(P, r.D / 2 - 1, 0, z, l, h, l); g.caja('#fff8e6', r.D / 2 - 1, h, z, l + .5, .5, l + .5); g.caja('#2f2b28', r.D / 2 + l / 2 - .96, h - 5, z, .1, 3.2, 1.4); g.pon(new THREE.ConeGeometry(l * .7, una ? 10 : 6, 4), T, r.D / 2 - 1, h + (una ? 5.5 : 3.5), z, PI / 4); g.caja('#e8d9a0', r.D / 2 - 1, h + (una ? 10 : 6), z, .15, 2, .15); g.caja('#e8d9a0', r.D / 2 - 1, h + (una ? 11 : 7), z, .15, .15, 1); }
    g.caja('#3b2a1e', r.D / 2 + (una ? 2.1 : .1), 0, 0, .3, 4.4, 2.6);
  }
  { const p = caja2(M.huella('Parque Morazán')), x = (p[0] + p[2]) / 2, z = (p[1] + p[3]) / 2; M.templo = { x, z, r: 7 }; sitio(x, z, 0); const P = '#e9e4d6';
    for (let i = 0; i < 3; i++) g.cil('#c9c3b4', 0, i * .3 - .3, 0, 7.4 - i * .5, .3 + (i ? 0 : .3), 7.4 - i * .5, 32); for (let i = 0; i < 16; i++) { const a = (i >> 1) * PI / 4 + (i % 2 ? .1 : -.1); g.cil(P, Math.cos(a) * 5.4, .6, Math.sin(a) * 5.4, .3, 5.6, .25, 10); } g.cil(P, 0, 6.2, 0, 6, 1, 6, 32); g.cil('#d6cfbd', 0, 7.2, 0, 6.2, .3, 6.2, 32); g.cupula('#cfc8b6', 0, 7.5, 0, 5.4, .82); g.cil(P, 0, 11.8, 0, .5, 1, .3, 8); g.pon(new THREE.CircleGeometry(5.6, 24), '#fff3d0', 0, 6.18, 0, 0, .7, 1, 1, 1, PI / 2); }
  { const p = caja2(M.huella('Parque Central de San José')), x = (p[0] + p[2]) / 2, z = (p[1] + p[3]) / 2; M.kiosco = { x, z, r: 6.4 }; sitio(x, z, 0); const P = '#d8d2c4';
    g.cil('#bdb6a6', 0, -.4, 0, 11, 1.5, 10.6, 8); for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8; g.pon(new THREE.CylinderGeometry(.9, .45, 8, 8), P, Math.cos(a) * 9.4, 5, Math.sin(a) * 9.4); const b = a + PI / 8; g.pon(new THREE.TorusGeometry(3.3, .38, 6, 14, PI), P, Math.cos(b) * 8.8, 6.6, Math.sin(b) * 8.8, -b + PI / 2, 0, 1, .7, 1); } g.cil(P, 0, 8.7, 0, 10.4, .9, 11.4, 8); g.pon(new THREE.ConeGeometry(11, 2.6, 8), '#c9c2b2', 0, 10.9, 0, PI / 8); g.pon(new THREE.CircleGeometry(8.6, 8), '#ffe9b8', 0, 8.66, 0, 0, .6, 1, 1, 1, PI / 2); }
  { const p = caja2(M.huella('Parque Nacional')), x = (p[0] + p[2]) / 2, z = (p[1] + p[3]) / 2; M.monumento = { x, z, r: 3.6 }; sitio(x, z, .3); const B = '#4b4a3a'; g.cil('#b9b2a2', 0, -.3, 0, 5, .8, 4.8, 8); g.caja('#cfc8b7', 0, .5, 0, 4, 1.2, 4); g.caja('#d9d2c1', 0, 1.7, 0, 2.7, 2.6, 2.7); g.caja('#cfc8b7', 0, 4.3, 0, 3.1, .3, 3.1);
    for (const [a, c, h] of [[-.7, -.5, 1.9], [.5, -.7, 2.1], [0, .6, 2.4], [.9, .4, 1.6], [-1, .6, 1.5]]) { g.cil(B, a, 4.6, c, .34, h * .75, .24, 7); g.pon(new THREE.SphereGeometry(.2, 7, 6), B, a, 4.6 + h * .75 + .2, c); g.pon(new THREE.CylinderGeometry(.08, .08, 1), B, a + .3, 4.6 + h * .7, c, 0, 0, 1, 1, 1, 0, -.9); } g.caja(B, .1, 6.8, .6, .06, 2, .06); g.caja(B, .55, 8, .6, .9, .6, .05); }
  estadio(g, sitio);
  const m = new THREE.Mesh(g.geo(), material({ emi: true, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; escena.add(m);
  M.solidos = [M.templo, M.kiosco, M.monumento];
}
function estadio(g, sitio) {
  const { x, z } = ESTADIO; sitio(x, z, 0); const cx = (a, r) => Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), .8) * r, sz = (a, r) => Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), .8) * r;
  const anillo = (perfil, color, n = 96, a0 = 0, a1 = Math.PI * 2, emi = 0) => { const p = []; for (let i = 0; i < n; i++) for (let k = 0; k < perfil.length - 1; k++) { const q = (j, l) => { const a = a0 + (a1 - a0) * j / n, [rx, rz, y] = typeof perfil[l] === 'function' ? perfil[l](j / n) : perfil[l]; return [cx(a, rx), y, sz(a, rz)]; }; const A = q(i, k), B = q(i + 1, k), C = q(i + 1, k + 1), D = q(i, k + 1); p.push(...A, ...C, ...B, ...A, ...D, ...C); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.computeVertexNormals(); g.pon(o, color, 0, 0, 0, 0, emi); };
  anillo([[47, 64, 0], [47, 64, 1.6]], '#2a4d9b'); anillo([[47, 64, 1.6], [62, 80, 8]], '#b8332e'); anillo([[62, 80, 8], [62, 80, 10.5]], '#d8d6d0'); anillo([[62, 80, 10.5], [80, 97, 21]], '#e9e7e1'); anillo([[80, 97, 21], [82, 99, 21], [83, 100, 9]], '#cfd2d2'); anillo([[83, 100, 9], [83, 100, 4]], '#35505e'); anillo([[83, 100, 4], [84, 101, -3]], '#b9b8b2'); for (let i = 0; i < 56; i++) { const a = i / 56 * Math.PI * 2; g.caja('#f1f2f0', cx(a, 84.5), -2, sz(a, 101.5), .7, 23, .7, -a); }
  for (const s of [0, Math.PI]) { anillo([t => [90, 104, 20 + 14 * Math.sin(t * Math.PI)], t => [72, 92, 27 + 15 * Math.sin(t * Math.PI)], t => [54, 78, 27 + 12 * Math.sin(t * Math.PI)]], '#f4f5f4', 40, s - 1.15, s + 1.15); anillo([t => [54, 78, 26.7 + 12 * Math.sin(t * Math.PI)], t => [53.4, 77.6, 26.2 + 12 * Math.sin(t * Math.PI)]], '#fffbe8', 40, s - 1.1, s + 1.1, 1); }
}
