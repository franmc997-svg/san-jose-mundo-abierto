// Avenida Central: bulevar peatonal del Mercado Central a la Calle 9 y tramo con tránsito hasta el Museo del Jade.
// Huellas de OpenStreetMap; alturas, colores y proporciones interpretados a mano a partir de fotos de referencia.
import * as THREE from 'three';
import { M, U, Malla, altura, material, azar, lim, mez } from './base.js';
const PI = Math.PI;

// ---------- eje de la avenida: x crece al este; "lado" es la distancia al eje, positiva al sur
const EJE = [[-421.9, -103.3], [-327.2, -94], [-231.8, -85.4], [-169.9, -79.7], [-139.2, -77], [-46.9, -66.8], [44.4, -58.4], [141.6, -49.7], [230.2, -40.6], [328.9, -31.7], [426.6, -22.4], [520, -13.1], [613.4, -5], [707.3, 4]];
const X0 = -334, XB = 520, X1 = 706;             // inicio, fin del bulevar y fin del tramo
const eje = x => { let i = 1; while (i < EJE.length - 1 && EJE[i][0] < x) i++; const [a, b] = [EJE[i - 1], EJE[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
const RUMBO = Math.atan2(107.3, 1129.2), SX = -Math.sin(RUMBO), SZ = Math.cos(RUMBO);
const en = (x, lado) => [x + SX * lado, eje(x) + SZ * lado];
const lado = (x, z) => (z - eje(x)) * SZ;
const cerca = (x, z, d) => x > X0 && x < X1 && Math.abs(lado(x, z)) < d;

// ---------- edificios: [lado, x dentro del frente, altura, color, estilo, detalles]
// v: vidrio · m: marco o franja · a: alero [color, alto, grueso, vuelo] · c: cortinas · z: zócalo y columnas
const G = '#8d9194', G2 = '#6f7477', NE = '#26282b', BL = '#e8e6e0', RO = '#b5302a';
const FRENTES = [
  ['S', -314, 7.2, '#3d9a94', 'clasico', { m: '#b5493c', a: ['#2f7f7c', 3.6, .3, 1.1], c: ['#c9ccd0'], z: '#b5493c' }],
  ['S', -295, 11, '#dda27c', 'ventanas', { v: '#5b5148', m: '#c98a62', a: ['#6b5a4d', 3.5, .35, 1.6] }],
  ['S', -258, 26.4, '#8f9496', 'vidrio', { v: '#5f7f92', a: ['#aeb2b3', 3.6, 1.15, 2.3], c: [G, G2, '#a99f86'], z: '#6d6a65' }],
  ['N', -214, 20, BL, 'rayas', { v: '#34373a', a: ['#1f2123', 3.5, 1.5, 1.8], c: [NE, G2], z: NE, abierto: .7 }],
  ['N', -204, 18, '#d9d8d3', 'liso', { a: ['#9fb0bb', 3.5, .9, 1.7], c: ['#5d6063', '#7a6a55'] }],
  ['N', -185, 16, '#7e868b', 'aletas', { v: '#454c51', m: '#8f979b', a: ['#cf7f93', 3.5, 1.7, 1.9], c: ['#4d5357'] }],
  ['S', -217, 8.4, '#274a8c', 'liso', { a: ['#dfe2e6', 3.5, .35, 1.4], c: [BL, '#cfd3d6'], z: '#274a8c' }],
  ['S', -199, 11.5, '#5e6468', 'vidrio', { v: '#3f474c', a: ['#5a5d5f', 3.5, .6, 2], abierto: .6, z: RO }],
  ['S', -186, 9, '#c2452f', 'ventanas', { v: '#4a3f3a', m: '#e0d8cc', a: ['#7d7f80', 3.5, .5, 1.8], c: ['#3f6fae'] }],
  ['S', -163, 15, '#a9adb0', 'paneles', { a: ['#9da1a4', 4.4, 1.5, 2.6], c: ['#2a2f33'], z: '#8b8780' }],
  ['S', -124, 10.5, RO, 'liso', { a: ['#2f3b2f', 3.4, 1, 1.1], c: ['#20382a'], z: '#1f3327', abierto: .7 }],
  ['S', -108, 13, '#e4e2dc', 'vidrio', { v: '#6f8b96', a: [BL, 3.5, .9, 1.9], z: '#8d5a3c', abierto: .8 }],
  ['S', -90, 26, '#b9ad98', 'huecos', { v: '#3b3833', a: ['#c98f9a', 3.5, .9, 1.7], c: ['#a7abad'] }],
  ['S', -74, 9.4, '#cfcabd', 'vidrio', { v: '#3c4246', a: [NE, 3.4, 1, 1.5], z: NE, abierto: .7 }],
  ['S', -59, 10.4, '#3c4043', 'paneles', { a: ['#d6d4ce', 3.4, .6, 1.3], c: ['#b34a38', G2], z: NE }],
  ['N', -26, 20.5, '#e3e0d6', 'balcones', { v: '#5a5f60', a: [BL, 3.5, 1.1, 1.6], c: ['#c3c6c7'] }],
  ['N', 2, 17.5, '#b8bcbb', 'ventanas', { v: '#474b4d', m: '#dcdcd8', a: ['#c9cbc9', 3.5, .5, 1.6], c: [G, NE] }],
  ['N', 28, 8, '#8c9092', 'liso', { a: ['#aeb4b8', 3.3, 1, .9], c: [G], abierto: .5, toldo: '#6d7174' }],
  ['S', -30, 10.6, '#2b2e31', 'vidrio', { v: '#3f464b', a: [NE, 3.4, .4, 1.9], c: ['#54483c'], z: NE, abierto: .4 }],
  ['S', -12, 7.4, '#5b4335', 'ventanas', { v: '#2b2521', m: '#6f5341', a: ['#4a372c', 3.4, .3, .9], z: '#4f392d' }],
  ['S', 3, 7.6, '#e6e4df', 'liso', { a: [BL, 3.4, 1.1, 1.3], c: ['#b9bcbd'] }],
  ['S', 26, 20.5, '#e2e1db', 'ventanas', { v: '#565d61', m: '#c9c8c1', a: ['#a9adc4', 3.4, 2.2, 1.2], z: '#b9bccd', abierto: .8 }],
  ['N', 57, 20.5, '#dddeda', 'franjas', { v: '#6d8487', m: BL, a: ['#d2d3d0', 3.4, 1.7, 1.9], c: [NE, G2] }],
  ['N', 85, 17.5, '#d3d6d6', 'franjas', { v: '#7a8b90', m: '#c1c6c7', a: ['#2f4a94', 3.4, 1.7, 1.9], c: [G, G2] }],
  ['N', 122, 20, '#c3c5bd', 'franjas', { v: '#59605f', m: '#8fae93', a: ['#cfd0cc', 3.4, 1.6, 1.8], c: [G, '#2f4766', G2] }],
  ['S', 51, 10.4, '#74838d', 'clasico', { v: '#3e4a52', m: '#93a2ab', a: [NE, 3.5, .35, 1], c: [G2], z: '#5b6972' }],
  ['S', 64, 10.4, '#74838d', 'clasico', { v: '#3e4a52', m: '#93a2ab', a: [NE, 3.5, .35, 1], c: [G2, '#3b2f33'], z: '#5b6972' }],
  ['S', 81, 9, '#c9c4b8', 'liso', { a: [RO, 3.4, 1.3, 1.7], z: '#d9d5cb', abierto: 1 }],
  ['S', 93, 8.6, '#4f9a55', 'liso', { a: ['#3b3f3c', 3.4, 1.1, 1.4], c: ['#9ca0a1', '#c23c66'] }],
  ['S', 118, 10.6, '#e5e4df', 'paneles', { a: ['#22302b', 3.4, 3.1, .7], c: ['#8f9395'], z: '#1c2623', abierto: .7 }],
  ['N', 153, 17, '#a9c3dc', 'aletas', { v: '#7f97a8', m: '#a9c3dc', a: ['#34527c', 3.4, .3, 1.9], z: '#dfe0dc', abierto: .8 }],
  ['N', 170, 12.4, '#dcdad4', 'franjas', { v: '#6f8f98', m: '#a8473f', a: ['#e2e1dc', 3.4, 1.3, 1.9], c: ['#4b3f39', G] }],
  ['N', 186, 14, '#d5d5d3', 'clasico', { v: '#6b4a40', m: '#8e969c', a: [NE, 3.5, .3, 1.2], c: ['#d9d9d6'], z: '#8a9197' }],
  ['N', 200, 29.6, '#cfc9bd', 'balcones', { v: '#6a625a', m: '#c8703a', a: [RO, 3.4, .5, 1.6], c: [G] }],
  ['N', 215, 20, '#e2dfda', 'aletas', { v: '#8d9599', m: '#c4574f', a: ['#a9aaa8', 3.9, .35, 2.6], c: ['#a3855f'], bovedas: true }],
  ['S', 158, 11.6, '#cfc3a8', 'clasico', { v: '#a9b4b6', m: '#e0d6bd', c: ['#8e8f8a'], z: '#7f8790', abierto: .7 }],
  ['S', 185, 11.4, '#a8c9a2', 'patrimonio', { v: '#3a2f28', m: '#e3e8da', z: '#4b4744' }],
  ['N', 248, 14.4, '#4a4e52', 'paneles', { v: '#97a9ae', a: ['#e3e3df', 3.6, 1.5, 1.6], z: '#33373a', abierto: 1 }],
  ['N', 284, 10.4, '#c0392b', 'liso', { m: '#9a9d9e', a: ['#c98a3c', 3.4, .4, 1.4], z: '#3b3f41', abierto: .8, marco: '#8f9395' }],
  ['N', 296, 8.6, '#dfe0dd', 'vidrio', { v: '#5e6b70', a: [BL, 3.4, .8, 1.5], abierto: .8 }],
  ['N', 304, 9.2, '#e2e2de', 'liso', { a: [BL, 3.4, .8, 1.4], c: [G], marco: '#2fa58f' }],
  ['N', 317, 12, '#6b4a3d', 'liso', { a: ['#2f3336', 3.4, .8, 1.4], c: [G2, G] }],
  ['N', 350, 40, '#4b5052', 'franjas', { v: '#262a2c', m: '#757b7c', a: ['#e4e1d9', 3.4, 2.4, 2], abierto: .6 }],
  ['N', 376, 11, '#b08d74', 'ventanas', { v: '#6d5a4e', m: '#dcd6cc', a: ['#c5c8c5', 3.4, .5, 1.8], c: [G] }],
  ['N', 395, 11, '#d9b9a6', 'rejilla', { v: '#c79d86', m: '#ecebe6', a: ['#c3cbc4', 3.5, .7, 2.3], abierto: .7, z: '#4b5559' }],
  ['N', 413, 9, '#c9c6bd', 'franjas', { v: '#5a5f60', m: '#d8d5cc', a: ['#bdbab0', 3.4, .5, 2.4], c: [NE, G] }],
  ['S', 345, 11, '#d0524f', 'liso', { a: ['#3b3e41', 3.4, 1.5, 1.3], c: [G, G2] }],
  ['S', 365, 10.6, '#d9d7d0', 'ventanas', { v: '#55595a', m: '#bcb8ae', a: ['#a33a33', 3.4, .9, 1.5], c: ['#c9ccce'] }],
  ['S', 385, 8.2, '#5c6163', 'vidrio', { v: '#3d484d', a: ['#383c3f', 3.4, .5, 1.7], c: ['#b03c52', G2] }],
  ['S', 401, 8, '#54595c', 'vidrio', { v: '#46535a', a: ['#2e3133', 3.4, .5, 1.8], abierto: .6 }],
  ['S', 415, 8.4, '#c98f9a', 'liso', { a: ['#4a4d50', 3.4, 1.7, 1.9], c: ['#5a4a3c', G2] }],
  ['N', 448, 23.4, '#e9e7e1', 'balcones', { v: '#5f6a6e', m: BL, a: ['#6fae3a', 3.5, .3, 2], c: ['#3a3028'], z: '#d4692c' }],
  ['N', 474, 9.4, '#c9c5ba', 'ventanas', { v: '#4a4f50', m: '#e2e0d9', a: ['#6fae3a', 3.5, .3, 2.4], c: ['#3a3a36'], z: '#3f4240' }],
  ['N', 491, 8.2, '#a03038', 'rejilla', { v: '#7d2329', m: '#c0474d', a: ['#8c2a31', 3.4, .5, 1], c: ['#d9d8d2'], z: '#8c2a31' }],
  ['N', 502, 7.6, '#c9a13f', 'liso', { a: ['#c79a35', 3.3, .5, 1.3], c: ['#6f8f5a', RO], z: '#4c6b45' }],
  ['N', 511, 11.6, '#cbc8bf', 'ventanas', { v: '#565a5a', m: '#aeaaa0', a: [BL, 3.4, .3, 1.5], c: [RO], z: '#3f7a4a' }],
  ['S', 449, 26.4, '#e4e4e1', 'ventanas', { v: '#687379', m: '#f1f0ed', a: [RO, 3.4, 1.7, 1.5], c: [BL], z: NE }],
  ['S', 467, 15, '#cbb48f', 'balcones', { v: '#5b544a', m: '#e6dfd0', a: ['#3a3d40', 3.5, 1, 1.3], z: NE, c: [G], abierto: .5 }],
  ['S', 476, 9.6, '#a08f70', 'paneles', { a: ['#4a463f', 3.4, .5, 1.2], c: [G2], z: '#3b3936' }],
  ['S', 494, 9.4, '#8f8577', 'liso', { a: ['#2c2d2e', 3.4, 1.2, 1.5], c: [G2, G], abierto: .5, z: '#33312f' }],
  ['S', 511, 7.6, '#e6dcc0', 'ventanas', { v: '#4a3a34', m: '#6b3d38', a: ['#8a4a42', 3.3, .15, .8], c: ['#6d7072', '#7d2f35'], z: '#7a3a3a' }],
  ['N', 530, 14, '#dfcdb0', 'franjas', { v: '#8f9da0', m: '#e2d3b8', a: ['#8e9293', 3.4, .5, 1], c: [NE, G2] }],
  ['N', 550, 13, '#9fa5a6', 'franjas', { v: '#5f8a88', m: '#b5bab9', a: [NE, 3.4, .9, .9], c: [NE], abierto: .5 }],
  ['N', 569, 9.4, '#303437', 'rejilla', { v: '#3b4145', m: '#15171a', a: [NE, 3.4, .6, .8], abierto: .7, z: NE }],
  ['N', 580, 9, '#e3c06a', 'ventanas', { v: '#4a3b30', m: '#b98a4a', z: '#b9803f', c: ['#33302c'] }],
  ['N', 591, 12, '#8f9698', 'vidrio', { v: '#3d474c', a: ['#c9ccce', 3.4, .3, .8], c: ['#aab4bb'] }],
  ['N', 601, 8.6, '#6e5a48', 'ventanas', { v: '#2f2a26', m: '#8b745d', a: ['#4a382c', 3.3, .6, 1], abierto: 1 }],
  ['N', 627, 14, '#b4542f', 'aletas', { v: '#4d4a48', m: '#b4542f', a: ['#a34a29', 3.4, .5, 1.3], c: [G2, RO] }],
  ['N', 637, 14, '#b4542f', 'liso', { a: ['#a34a29', 3.4, .5, 1.3], c: [G2] }],
  ['N', 647, 14, '#b4542f', 'ventanas', { v: '#5b6468', m: '#c46a45', a: ['#a34a29', 3.4, .5, 1.3], c: [G2, NE] }],
  ['N', 668, 7.6, '#43a53a', 'liso', { c: ['#3a8f33', BL], z: '#3a9632' }],
  ['N', 700, 6.6, '#e2b52c', 'liso', { a: ['#e2b52c', 3.4, .3, .5], z: '#5b3a78', c: ['#5b3a78'] }],
  ['S', 532, 20, '#34373a', 'liso', { a: [RO, 3.3, 1.2, 1.5], z: '#8f2f2b', abierto: .9 }],
  ['S', 545, 7.2, '#d9d2c2', 'liso', { a: ['#c9a13f', 3.3, .4, 1.5], c: [RO] }],
  ['S', 560, 9.4, '#bfc3c4', 'franjas', { v: '#6e7577', m: '#d6d8d8', a: ['#c9ccce', 3.4, .3, 2], c: ['#5a5d60', G2], abierto: .4 }],
  ['S', 588, 8, '#c4bfb4', 'ventanas', { v: '#51504c', m: '#dcd8ce', a: ['#d4d1c8', 3.3, .4, 2], c: ['#38423a', G2, '#4a4038'], z: BL }],
  ['S', 632, 17, '#8b8a86', 'brutal', { v: '#22252a', m: '#d9d9d5', a: ['#77756f', 3.4, 1.1, 2], c: ['#2b4a86', NE], z: '#77756f' }],
  ['S', 649, 6.8, '#6f8a5c', 'liso', { a: ['#4b5a45', 3.3, .4, 2.2], c: ['#3c6b4a', '#b0663a'] }],
  ['S', 658, 8, '#d9d6cd', 'ventanas', { v: '#565c5e', m: '#c4bfb2', a: ['#c9c6bd', 3.3, .4, 2.2], c: [G] }],
  ['S', 668, 8, '#cfd3d4', 'franjas', { v: '#6e7a7e', m: '#e3e4e2', a: ['#d8d9d6', 3.3, .4, 2.2], c: [G2, '#2f4f7d'] }],
  ['S', 682, 8.4, '#e0dfda', 'ventanas', { v: '#4b5254', m: '#cfcdc6', a: ['#dcdad4', 3.3, .4, 2.2], c: ['#5a7a70'], z: BL }],
  ['S', 696, 11.4, '#d6d4ce', 'paneles', { a: ['#4b5052', 3.3, 1, 1.8], c: ['#4b5052', '#8fb8b0'], z: '#d6d4ce' }],
];
const MERCADO = { H: 5.4, c: '#8cc3bb', e: 'liso', a: ['#8d7f78', 3.2, .35, 2.1], cs: [G2, '#5a6e70', '#6a7274'], z: '#7db5ad' };

const frentes = [], centrales = {};              // { lado, p: spec, ar: [[ax, az, bx, bz]] } en metros
export function preparaAvenida() {
  M.avenida = false; const buscado = n => M.edificios.findIndex(e => e[2] === n);
  if (buscado('Mercado Central de San José') < 0 || !M.calles.some(s => s.c === 8 && /^Avenida Central/.test(M.nombres[s.n] || ''))) return; M.avenida = true; M.tonos = new Map();
  M.edificios.forEach((e, i) => {
    const p = e[4], n = p.length; let xa = 1e9, xb = -1e9, S = ''; const ar = [];
    if (p[0] < -4400 || p[0] > 8200 || Math.abs(p[1] / 10 - eje(p[0] / 10)) > 140) return;
    if (e[2] === 'Banco Central de Costa Rica') { e[1] = 330; e[3] = 0; e[0] = 2; M.tonos.set(i, '#d9dcdd'); centrales.banco = { i, p: p.map(v => v / 10) }; return; }
    for (let k = 0; k < n; k += 2) {
      const ax = p[k] / 10, az = p[k + 1] / 10, bx = p[(k + 2) % n] / 10, bz = p[(k + 3) % n] / 10, L = Math.hypot(bx - ax, bz - az); if (L < .9) continue;
      const x = (ax + bx) / 2, z = (az + bz) / 2, d = lado(x, z), nz = -(bx - ax) / L; if (x < X0 || x > X1 + 4 || Math.abs(d) > 12.5 || Math.abs(nz) < .45 || nz * d > 0) continue;
      ar.push([ax, az, bx, bz]); xa = Math.min(xa, ax, bx); xb = Math.max(xb, ax, bx); S = d < 0 ? 'N' : 'S';
    }
    if (!ar.length) return; const f = FRENTES.find(q => q[0] === S && q[1] > xa && q[1] < xb);
    const q = e[2] === 'Mercado Central de San José' ? MERCADO : f && { ...f[5], cs: f[5].c, H: f[2], c: f[3], e: f[4] }; if (!q || M.propio?.has(e[2]) || omiteAvenida((xa + xb) / 2, ar[0][1], e[2])) return;
    e[1] = Math.round(q.H * 10); e[3] = 0; if (e[0] > 3) e[0] = 1; M.tonos.set(i, q.c); frentes.push({ i, S, q, ar, xa, xb });
  });
  M.arboles = M.arboles.filter(([x, z]) => !cerca(x / 10, z / 10, x < 5200 ? 6.5 : 8));
  for (const [x, l, t] of [[655, 4.7, 9], [667, 4.7, 8], [690, 4.7, 7], [657, -4.8, 11], [671, -4.8, 10], [684, -4.8, 9]]) { const p = en(x, l); M.arboles.push([p[0] * 10, p[1] * 10, 0, t]); }
  M.postes = M.postes.map(f => { const o = []; for (let i = 0; i < f.length; i += 3) if (!cerca(f[i] / 10, f[i + 1] / 10, 9)) o.push(f[i], f[i + 1], f[i + 2]); return o; }).filter(f => f.length);
  for (const r of M.rotulos) if (cerca(r[0] / 10, r[1] / 10, 13) && Math.abs(Math.cos(r[2] / 100)) > .5) { r[0] += Math.sin(r[2] / 100) * 3.4; r[1] += Math.cos(r[2] / 100) * 3.4; }   // el rótulo queda delante de la fachada nueva
  (M.pintas ||= []).unshift(pintaAvenida);
}
// Quioscos y parada de bus: vienen como edificios en los datos y aquí se modelan como lo que son.
const SUELTOS = [[-119.5, -81], [-58, -77], [674.5, 4.2]];
export const omiteAvenida = (x, z) => !!M.avenida && SUELTOS.some(([a, b]) => Math.hypot(x - a, z - b) < 4.5);
export const quitaFaroles = () => { if (M.avenida) M.faroles = M.faroles.filter(([x, z]) => !cerca(x, z, 8)); };

// ---------- piso
const CRUCES = []; function cruces() {           // calles que atraviesan la avenida: [x, ancho, rumbo]
  if (CRUCES.length) return CRUCES;
  for (const s of M.calles) if (s.c < 7) for (let i = 2; i < s.p.length; i += 2) {
    const ax = s.p[i - 2], az = s.p[i - 1], bx = s.p[i], bz = s.p[i + 1], a = lado(ax, az), b = lado(bx, bz); if (Math.abs(bz - az) < Math.abs(bx - ax) || Math.min(Math.abs(a), Math.abs(b)) > 1 && a * b > 0) continue;
    const t = lim(a / (a - b || 1), 0, 1), x = mez(ax, bx, t); if (x < X0 - 8 || x > X1 + 6 || CRUCES.some(c => Math.abs(c.x - x) < 5)) continue; CRUCES.push({ x, w: s.w, a: Math.atan2(bz - az, bx - ax) });
  } return CRUCES;
}
const libre = (x, m = 3) => !cruces().some(c => Math.abs(c.x - x) < c.w / 2 + m);
const LOSAS = [[-292, 0], [-246, 1.2], [-215, -1.5], [-180, 1.8], [-128, 2.4], [-82, 2.6], [-24, -2.5], [22, 1.4], [70, .6], [118, -.6], [152, 1], [182, -.8], [206, 1], [350, -2.3], [392, -2.6], [440, 2.6], [468, 3], [505, -1.6]];
const JARDIN = [[-165, -146, -6.3, -21], [-138, -126, -6, -14], [-112, -66, -5.6, -9], [-51.5, -48, -5.5, -11]];
function pintaAvenida(c, x0, z0, L) {
  if (x0 > X1 + 10 || x0 + L < X0 - 10 || z0 > 25 || z0 + L < -120) return; const r = azar(5);
  const banda = (xa, xb, la, lb) => { c.beginPath(); const n = Math.ceil((xb - xa) / 20); for (let i = 0; i <= n; i++) { const p = en(mez(xa, xb, i / n), la); i ? c.lineTo(...p) : c.moveTo(...p); } for (let i = n; i >= 0; i--) c.lineTo(...en(mez(xa, xb, i / n), lb)); c.closePath(); };
  const cuadro = (x, l, a, b, col) => { const p = en(x, l); c.save(); c.translate(...p); c.rotate(RUMBO); c.fillStyle = col; c.fillRect(-a / 2, -b / 2, a, b); c.restore(); };
  c.save(); c.setLineDash([]); c.lineCap = 'butt';
  c.fillStyle = '#6c625b'; banda(X0, -141, -7.5, 9); c.fill(); banda(-141, -47, -5.6, 7.5); c.fill(); banda(-47, 226, -8, 7.5); c.fill(); banda(226, XB - 4, -8, 7.5); c.fill();   // adoquín hexagonal: el dibujo lo pone el sombreador del suelo
  for (let i = 0; i < 260; i++) { const x = mez(X0, XB - 6, r()), l = (r() - .5) * 11; c.globalAlpha = .1 + r() * .16; cuadro(x, l, 1 + r() * 5, .6 + r() * 1.6, r() < .5 ? '#5b514a' : '#8f8174'); } c.globalAlpha = 1;
  for (const [a, b, l0, l1] of JARDIN) { banda(a, b, l0, l1); c.fillStyle = '#5d7a3a'; c.fill(); c.strokeStyle = '#a7a196'; c.lineWidth = .3; c.stroke(); for (let i = 0; i < (b - a) * 3; i++) { const p = en(mez(a + .6, b - .6, r()), mez(l0 - .6, l1 + .6, r())); c.fillStyle = ['#b5472f', '#c9713c', '#3f5f2a', '#46682f'][r() * 4 | 0]; c.beginPath(); c.arc(...p, .3 + r() * .5, 0, 7); c.fill(); } }
  for (const [x, l] of LOSAS) { cuadro(x, l, 3.3, 1.7, '#a8a49b'); for (const o of [-.95, 0, .95]) cuadro(x + o, l, .75, 1, '#5d5f60'); }
  for (let i = 0; i < 46; i++) { const x = mez(X0 + 4, XB - 8, r()); if (libre(x, 1)) cuadro(x, (r() < .5 ? -1 : 1) * (3 + r() * 1.4), 1.2, .5, r() < .5 ? '#c2beb4' : '#55565a'), cuadro(x, 0, .01, .01, '#555'); }
  // tramo con tránsito: aceras de concreto, franja táctil, calzada y cordón amarillo
  banda(XB, X1, -11, 11); c.fillStyle = '#8f8d87'; c.fill(); c.strokeStyle = 'rgba(60,60,58,.35)'; c.lineWidth = .07; c.beginPath(); for (let x = XB + 4; x < X1; x += 2.4) for (const s of [-1, 1]) { c.moveTo(...en(x, s * 3.6)); c.lineTo(...en(x, s * 10)); } c.stroke();
  for (const [l, w, col] of [[5.9, .42, '#c79a3f'], [-5.2, .42, '#c79a3f']]) { banda(XB + 5, X1 - 6, l - w / 2, l + w / 2); c.fillStyle = col; c.fill(); }
  banda(XB, X1, -3.5, 3.5); c.fillStyle = '#47484b'; c.fill(); for (const s of [-1, 1]) { banda(XB + 6, X1, s * 3.5, s * 3.78); c.fillStyle = '#d8a328'; c.fill(); banda(XB + 6, X1, s * 3.15, s * 3.27); c.fillStyle = '#c9c7bf'; c.fill(); }
  // cruces: calzada de lado a lado y cuadrícula amarilla
  for (const q of cruces()) {
    const p = en(q.x, 0), h = q.x > XB + 5 ? 3.5 : 5.2; c.save(); c.translate(...p); c.rotate(q.a); c.fillStyle = '#4a4b4d'; c.fillRect(-(q.x > XB + 5 ? 11 : 10), -q.w / 2, q.x > XB + 5 ? 22 : 20, q.w);
    c.beginPath(); c.rect(-h, -q.w / 2 + .2, 2 * h, q.w - .4); c.clip(); c.strokeStyle = 'rgba(214,160,44,.8)'; c.lineWidth = .24; c.beginPath(); for (let k = -16; k < 17; k += 2.3) { c.moveTo(k - 5, -5); c.lineTo(k + 5, 5); c.moveTo(k + 5, -5); c.lineTo(k - 5, 5); } c.stroke(); c.lineWidth = .5; c.strokeRect(-h, -q.w / 2 + .2, 2 * h, q.w - .4); c.restore();
  }
  c.restore();
}

// ---------- pincel de fachada: t avanza de a hacia b, s sale de la pared; solo se crean las caras visibles
const TONO = new Map(), tono = c => { let k = TONO.get(c); if (!k) TONO.set(c, k = new THREE.Color(c)); return k; };
const CORT = .005, ONDA = .01, HOJA = .015;       // valores mínimos de brillo que marcan cortina metálica, lámina acanalada y follaje
function pared(ax, az, bx, bz, y0) {
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, nx = dz, nz = -dx, P = (t, y, s) => [ax + dx * t + nx * s, y0 + y, az + dz * t + nz * s];
  const cara = (g, c, a, b, d, e, n, emi) => { const k = tono(c); for (const p of [a, d, b, a, e, d]) { g.p.push(...p); g.n.push(...n); g.c.push(k.r, k.g, k.b); g.e.push(emi); } };
  const w = { L, nx, nz, P, t: x => (x - ax) / dx, x: t => ax + dx * t, suelo: t => altura(ax + dx * t + nx, az + dz * t + nz) - y0,
    plano: (g, c, t0, t1, y, y1, s, emi = 0) => cara(g, c, P(t0, y, s), P(t1, y, s), P(t1, y1, s), P(t0, y1, s), [nx, 0, nz], emi),
    caja(g, c, t0, t1, y, y1, s0, s1, emi = 0, abajo = true) {
      w.plano(g, c, t0, t1, y, y1, s1, emi); cara(g, c, P(t0, y1, s1), P(t1, y1, s1), P(t1, y1, s0), P(t0, y1, s0), [0, 1, 0], emi); if (abajo) cara(g, c, P(t0, y, s0), P(t1, y, s0), P(t1, y, s1), P(t0, y, s1), [0, -1, 0], emi);
      cara(g, c, P(t0, y, s0), P(t0, y, s1), P(t0, y1, s1), P(t0, y1, s0), [-dx, 0, -dz], emi); cara(g, c, P(t1, y, s1), P(t1, y, s0), P(t1, y1, s0), P(t1, y1, s1), [dx, 0, dz], emi);
    },
    losa(g, c, t0, y, t1, y1, h, s0, s1) { cara(g, c, P(t0, y, s1), P(t1, y1, s1), P(t1, y1 + h, s1), P(t0, y + h, s1), [nx, 0, nz], 0); cara(g, c, P(t0, y + h, s1), P(t1, y1 + h, s1), P(t1, y1 + h, s0), P(t0, y + h, s0), [0, 1, 0], 0); cara(g, c, P(t0, y, s0), P(t1, y1, s0), P(t1, y1, s1), P(t0, y, s1), [0, -1, 0], 0); },
    arco(g, c, t, y, s, r, emi = 0) { const n = 8, k = tono(c); for (let i = 0; i < n; i++) { const a = i / n * PI, b = (i + 1) / n * PI; for (const p of [P(t, y, s), P(t - Math.cos(b) * r, y + Math.sin(b) * r, s), P(t - Math.cos(a) * r, y + Math.sin(a) * r, s)]) { g.p.push(...p); g.n.push(nx, 0, nz); g.c.push(k.r, k.g, k.b); g.e.push(emi); } } } };
  return w;
}
const MERC = ['#b5523e', '#d9b05c', '#54748f', '#e6e0d2', '#7d9470', '#bd8794', '#3f4a57'];
function planta(w, V, D, q, r) {                  // locales a nivel de calle, por módulos que siguen la pendiente
  const n = Math.max(1, Math.round(w.L / 3.5)), b = w.L / n, techo = q.a ? q.a[1] : 3.3;
  for (let i = 0; i < n; i++) {
    const t0 = i * b, t1 = t0 + b, y = w.suelo(t0 + b / 2), m = Math.min(.28, b * .12), ab = r() < (q.abierto ?? .22), c = (q.cs || [G])[r() * (q.cs || [G]).length | 0];
    if (ab) { w.plano(D, '#8d7657', t0 + m, t1 - m, y, y + 2.65, .15, .26); for (let k = 0; k < 4; k++) for (let u = t0 + m + .12; u < t1 - m - .3;) { const a = Math.min(.18 + r() * .5, t1 - m - .1 - u), h = .35 + k * .55; if (r() < .8) w.plano(D, MERC[r() * 7 | 0], u, u + a, y + h, y + h + .2 + r() * .22, .17, .16); u += a + .06 + r() * .1; } w.plano(D, '#1d1f21', t0 + b / 2 - .03, t0 + b / 2 + .03, y, y + 2.65, .19); w.plano(D, '#1d1f21', t0 + m, t1 - m, y + 2.58, y + 2.68, .19); }
    else w.plano(D, c, t0 + m, t1 - m, y - .1, y + 2.65, .15, CORT);
    if (i) w.caja(D, q.z || q.c, t0 - m, t0 + m, y - .6, Math.max(techo + .1, y + 2.9), .1, .24, 0, false);
  }
  if (q.z) for (const [a, c] of [[0, .28], [w.L - .28, w.L]]) w.plano(D, q.z, a, c, w.suelo(a) - .6, techo + .2, .16);
}
function alero(w, V, D, q, y) {
  const [c, h, g, v] = q.a, vu = Math.min(v, w.L * .8);
  if (q.bovedas) { const n = Math.max(1, Math.round(w.L / 6)), b = w.L / n; for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const f = u => y + h + 1.5 * Math.sin(u * PI); w.losa(V, c, (i + k / 8) * b, f(k / 8), (i + (k + 1) / 8) * b, f((k + 1) / 8), g, .1, vu); } return; }
  w.caja(V, c, .02, w.L - .02, y + h, y + h + g, .1, vu); if (g > .9) w.plano(D, '#cfd1cf', .1, w.L - .1, y + h + .02, y + h + .08, vu + .02);
  if (vu > 1.2) for (let t = 2; t < w.L - 1; t += 4) { const p = [w.P(t, y + h - .02, vu * .55), .3], k = tono('#fff0cf'); for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) { D.p.push(p[0][0] + a * .16, p[0][1], p[0][2] + b * .16); D.n.push(0, -1, 0); D.c.push(k.r, k.g, k.b); D.e.push(1); } }
}
const ALTOS = {
  liso(w, V, D, q, y, H) { w.caja(D, q.m || '#c9c7c0', 0, w.L, H - .3, H + .05, .1, .3); if (q.marco) for (const [a, b, c, d] of [[0, .5, y, H], [w.L - .5, w.L, y, H], [0, w.L, H - .7, H + .1]]) w.caja(V, q.marco, a, b, c, d, .1, .7); },
  paneles(w, V, D, q, y, H, r) { const n = Math.max(2, Math.round(w.L / 3)), f = Math.max(1, Math.round((H - y) / 2.2)); for (let i = 1; i < n; i++) w.plano(D, '#5f6366', i * w.L / n - .03, i * w.L / n + .03, y, H, .14); for (let i = 1; i < f; i++) w.plano(D, '#5f6366', 0, w.L, mez(y, H, i / f) - .03, mez(y, H, i / f) + .03, .14); if (q.v) w.plano(D, q.v, w.L * .12, w.L * .62, y + .8, H - 1.6, .16, .35); },
  ventanas(w, V, D, q, y, H, r) { const f = Math.max(1, Math.floor((H - y - .5) / 3.1)), h = (H - y - .5) / f, n = Math.max(1, Math.round(w.L / 3)), b = w.L / n; for (let j = 0; j < f; j++) for (let i = 0; i < n; i++) { const t = (i + .5) * b, a = Math.min(.85, b * .32), v = y + j * h + h * .26; w.plano(D, q.m, t - a - .14, t + a + .14, v - .14, v + h * .52 + .14, .15); w.plano(D, q.v, t - a, t + a, v, v + h * .52, .17, r() < .35 ? .5 : 0); w.plano(D, q.m, t - .04, t + .04, v, v + h * .52, .18); } w.caja(D, q.m, 0, w.L, H - .35, H + .1, .1, .45); },
  huecos(w, V, D, q, y, H, r) { const f = Math.floor((H - y) / 3), n = Math.max(2, Math.round(w.L / 5)); for (let j = 0; j < f; j++) for (let i = 0; i < n; i++) { const t = (i + .5) * w.L / n, v = y + j * 3 + 1.1; w.plano(D, q.v, t - .7, t + .7, v, v + .8, .15, r() < .3 ? .5 : 0); } w.caja(D, '#8c7f6c', 0, w.L, H - .3, H + .1, .1, .4); },
  franjas(w, V, D, q, y, H, r) { const f = Math.max(1, Math.round((H - y) / 3.2)), h = (H - y) / f, n = Math.max(1, Math.round(w.L / 3)); for (let j = 0; j < f; j++) { const v = y + j * h; for (let i = 0; i < n; i++) w.plano(D, q.v, i * w.L / n + .05, (i + 1) * w.L / n - .05, v + h * .34, v + h * .9, .15, r() < .3 ? .45 : 0); w.caja(D, q.m, 0, w.L, v + h * .9, v + h * 1.3 > H ? H + .1 : v + h * 1.3, .1, .38); } },
  balcones(w, V, D, q, y, H, r) { const f = Math.max(1, Math.round((H - y) / 3.1)), h = (H - y) / f, n = Math.max(1, Math.round(w.L / 3.4)), m = q.m || q.c; for (let j = 0; j < f; j++) { const v = y + j * h; for (let i = 0; i < n; i++) w.plano(D, q.v, i * w.L / n + .1, (i + 1) * w.L / n - .1, v + .1, v + h * .88, .15, r() < .35 ? .5 : 0); w.caja(V, m, .05, w.L - .05, v - .05, v + 1, .1, 1.15); } w.caja(V, q.c, 0, w.L, H - .3, H + .15, .1, 1.35); },
  aletas(w, V, D, q, y, H, r) { const f = Math.max(1, Math.round((H - y) / 3.2)), h = (H - y) / f; for (let j = 0; j < f; j++) { w.plano(D, q.v, 0, w.L, y + j * h + .3, y + (j + 1) * h - .1, .14, r() < .4 ? .35 : 0); } const n = Math.max(2, Math.round(w.L / 1.25)); for (let i = 0; i <= n; i++) { const t = lim(i * w.L / n, .1, w.L - .1); w.caja(D, q.m, t - .09, t + .09, y, H - .2, .1, .55, 0, false); } w.caja(D, q.c, 0, w.L, H - .3, H + .1, .1, .65); },
  vidrio(w, V, D, q, y, H, r) { const f = Math.max(1, Math.round((H - y) / 3.2)), h = (H - y - .4) / f, n = Math.max(1, Math.round(w.L / 2.6)), b = w.L / n; for (let j = 0; j < f; j++) for (let i = 0; i < n; i++) w.plano(D, q.v, i * b + .05, (i + 1) * b - .05, y + j * h + .05, y + (j + 1) * h - .05, .15, r() < .3 ? .4 : 0); w.caja(D, q.c, 0, w.L, H - .4, H + .1, .1, .3); },
  rayas(w, V, D, q, y, H) { const f = Math.max(1, Math.round((H - y) / 3.6)), h = (H - y) / f, n = Math.max(2, Math.round(w.L / 1.5)), b = w.L / n; for (let j = 0; j < f; j++) for (let i = 0; i < n; i++) w.plano(D, q.v, (i + .22) * b, (i + .78) * b, y + j * h + .45, y + (j + 1) * h - .35, .15, (i * 7 + j * 5) % 6 ? 0 : .4); w.caja(D, q.c, 0, w.L, H - .3, H + .2, .1, .5); },
  rejilla(w, V, D, q, y, H) { const n = Math.max(2, Math.round(w.L / 2.4)), f = Math.max(1, Math.round((H - y) / 2.4)); for (let i = 0; i <= n; i++) { const t = lim(i * w.L / n, .08, w.L - .08); w.caja(D, q.m, t - .08, t + .08, y, H, .1, .4, 0, false); } for (let j = 0; j <= f; j++) w.caja(D, q.m, 0, w.L, mez(y, H, j / f) - .08, mez(y, H, j / f) + .08, .1, .36); w.plano(D, q.v, 0, w.L, y, H, .14, .15); },
  brutal(w, V, D, q, y, H, r) { const f = Math.max(1, Math.round((H - y) / 3.3)), h = (H - y) / f; for (let j = 0; j < f; j++) { const v = y + j * h; w.plano(D, q.v, 0, w.L, v + h * .45, v + h, .14, r() < .3 ? .3 : 0); w.caja(V, q.m, 0, w.L, v, v + h * .45, .1, .8); for (let t = .8; t < w.L; t += 1.6) w.caja(D, q.c, t - .18, t + .18, v + h * .45, v + h, .1, .7, 0, false); } w.caja(V, q.c, 0, w.L, H - .2, H + .5, .1, .9); },
  clasico(w, V, D, q, y, H, r) { const n = Math.max(1, Math.round(w.L / 3.6)), b = w.L / n, f = Math.max(1, Math.round((H - y - 1.2) / 3.6)), h = (H - y - 1.2) / f; for (let i = 0; i <= n; i++) { const t = lim(i * b, .32, w.L - .32); w.caja(D, q.m, t - .3, t + .3, w.suelo(t) - .5, H - 1.2, .1, .34, 0, false); w.caja(D, q.m, t - .42, t + .42, H - 1.6, H - 1.2, .1, .46); } for (let j = 0; j < f; j++) for (let i = 0; i < n; i++) { const t = (i + .5) * b, a = Math.min(.95, b * .28), v = y + j * h + .5; w.plano(D, q.m, t - a - .16, t + a + .16, v - .16, v + h - 1.2, .15); w.plano(D, q.v, t - a, t + a, v, v + h - 1.4, .17, r() < .4 ? .5 : 0); w.plano(D, q.m, t - .04, t + .04, v, v + h - 1.4, .18); w.caja(D, q.m, t - a - .3, t + a + .3, v + h - 1.2, v + h - 1.02, .1, .38); } w.caja(V, q.m, 0, w.L, H - 1.2, H - .75, .1, .75); w.caja(D, q.c, 0, w.L, H - .75, H + .1, .1, .28); w.caja(D, q.m, 0, w.L, H, H + .16, .1, .45); },
  patrimonio(w, V, D, q, y, H, r) {               // antiguo banco: zócalo de piedra, arcos con rejas, pilastras y alero con canes
    const n = Math.max(1, Math.round(w.L / 4.1)), b = w.L / n, s = w.suelo(w.L / 2); w.caja(D, q.z, 0, w.L, s - 1, s + 1.35, .1, .4); w.caja(D, q.m, 0, w.L, 6.1, 6.5, .1, .5);
    for (let i = 0; i <= n; i++) for (const o of i % n ? [-.36, .36] : [i ? -.4 : .4]) { const t = i * b + o; w.caja(D, q.m, t - .22, t + .22, s + 1.35, 6.1, .1, .42, 0, false); w.caja(D, q.m, t - .2, t + .2, 6.5, H - 1, .1, .32, 0, false); }
    for (let i = 0; i < n; i++) { const t = (i + .5) * b, pu = i === (n >> 1), a = pu ? 1.05 : .9, v = pu ? s : s + 1.7, e = r() < .5 ? .5 : 0; w.plano(D, q.m, t - a - .22, t + a + .22, v, 4.2, .14); w.arco(D, q.m, t, 4.2, .14, a + .22); w.plano(D, pu ? '#4a2417' : q.v, t - a, t + a, v, 4.2, .16, e); w.arco(D, q.v, t, 4.2, .16, a, e); for (const o of [-.6, -.2, .2, .6]) w.plano(D, '#191a1b', t + o * a - .025, t + o * a + .025, v, 4.6, .19); for (const o of [-.75, .75]) { w.plano(D, q.m, t + o - .52, t + o + .52, 7.1, H - 1.6, .14); w.plano(D, q.v, t + o - .4, t + o + .4, 7.2, H - 1.7, .16, r() < .4 ? .5 : 0); } }
    w.caja(V, '#a9553c', -.2, w.L + .2, H - .5, H - .25, .1, 1.5); for (let t = .3; t < w.L; t += 1.05) w.caja(D, q.m, t - .08, t + .08, H - .95, H - .5, .1, 1.2);
  },
};

// ---------- letreros de edificios: todos en una sola textura
function letreros(escena, lista) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'), P = [], N = [], T = [], K = []; x.textAlign = 'center'; x.textBaseline = 'middle'; let fy = 0, vx = 0;
  for (const [w, txt, t, y, an, al, col, fu, s] of lista) {
    const ver = al > an, W = ver ? 100 : 1024, A = ver ? 400 : 88, X = ver ? vx : 0, Y = ver ? 620 : fy; ver ? vx += 104 : fy += 92; x.fillStyle = col; x.save();
    if (ver) { const l = [...txt], h = A / l.length; x.font = `700 ${h * .95}px ${fu}`; l.forEach((q, i) => x.fillText(q, X + W / 2, Y + h * (i + .5))); } else { x.font = `700 70px ${fu}`; const k = Math.min(1, 1000 / x.measureText(txt).width); x.translate(512, Y + A / 2 + 3); x.scale(Math.max(k, .2) * (k < 1 ? 1 : Math.min(1000 / x.measureText(txt).width, 1.6)), k); x.fillText(txt, 0, 0); } x.restore();
    const u0 = X / 1024, u1 = (X + W) / 1024, v1 = 1 - Y / 1024, v0 = 1 - (Y + A) / 1024, q = [[-1, 0, u1, v0], [1, 1, u0, v1], [1, 0, u0, v0], [-1, 0, u1, v0], [-1, 1, u1, v1], [1, 1, u0, v1]]; for (const [a, b, u, v] of q) { P.push(...w.P(t + a * an / 2, y + b * al, s)); N.push(w.nx, 0, w.nz); T.push(u, v); K.push(0); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  escena.add(new THREE.Mesh(g, material({ color: false, mapa: t, alphaTest: .4, frag: 'brillo+=diffuseColor.rgb*uNoche*.35;' })));
}

const FRAG = `{float ds=length(vW-cameraPosition),ce=smoothstep(60.,14.,ds);
if(abs(vEmi-.005)<.002)diffuseColor.rgb*=1.-.3*ce*smoothstep(.35,.0,abs(fract(vW.y*9.)-.5));else if(abs(vEmi-.01)<.002)diffuseColor.rgb*=1.-.28*smoothstep(160.,40.,ds)*smoothstep(.3,.0,abs(fract((vW.x-vW.z)*1.5)-.5));
if(abs(vEmi-.015)<.002){vec3 h=vW*vec3(1.,1.3,1.);float n=ru(h.xz*3.1+h.y*2.3)*.5+ru(h.xy*8.+h.z*6.)*.5;diffuseColor.rgb*=.45+1.1*mix(.5,n,smoothstep(120.,20.,ds));}else if(vEmi<.02){diffuseColor.rgb*=.86+.2*ru(vec2(vW.x+vW.z,vW.y*.7)*.8);diffuseColor.rgb*=mix(1.,.8+.3*ru(vec2((vW.x-vW.z)*2.1,vW.y*.3)),.5);}else{vec3 v=normalize(vW-cameraPosition);diffuseColor.rgb=mix(diffuseColor.rgb,uCielo*.5,.18*(1.-uNoche));}}altoLuz=.55*smoothstep(12.,0.,vW.y-2.);`;
const LUZ = 'outgoingLight+=vec3(1.,.76,.44)*step(.02,vEmi)*step(vEmi,.98)*vEmi*uNoche*.6;';
const monta = (escena, g, mat, sombra) => { if (!g.p.length) return; const m = new THREE.Mesh(g.geo(), mat); m.castShadow = sombra; m.receiveShadow = true; escena.add(m); return m; };

const trozos = [];                               // piezas por tramo de unos 175 m, para no dibujar lo lejano
export function visiblesAvenida(x, z) { for (const t of trozos) t.m.visible = Math.hypot(t.x - x, t.z - z) < t.max; }
export function creaAvenida(escena, listaE) {
  if (!M.avenida) return; const mat = material({ emi: true, side: THREE.DoubleSide, frag: FRAG, final: LUZ }), TR = 175, n = Math.ceil((X1 - X0) / TR), V = [], D = [], A = [], letras = [], por = new Map(listaE.map(e => [e.i, e]));
  for (let i = 0; i < n; i++) { V.push(new Malla()); D.push(new Malla()); A.push(new Malla()); } const tr = x => lim(Math.floor((x - X0) / TR), 0, n - 1), SER = 'Georgia,serif', CON = '"Barlow Condensed","Arial Narrow",sans-serif';
  for (const f of frentes) {
    const e = por.get(f.i); if (!e) continue; const k = tr((f.xa + f.xb) / 2), q = f.q, r = azar(f.i + 5), H = e.H;
    for (const a of f.ar) {
      const w = pared(...a, e.y0), g = w.suelo(w.L / 2), baja = Math.min(w.suelo(0), w.suelo(w.L)) - .8, q2 = q.a ? { ...q, a: [q.a[0], q.a[1] + g, q.a[2], q.a[3]] } : q, y = q.a ? q2.a[1] + q.a[2] + .1 : g + 3.5;
      w.caja(D[k], q.c, 0, w.L, baja, H, 0, .12, 0, false); if (q.e !== 'patrimonio') planta(w, V[k], D[k], q2, r); if (q.a) alero(w, V[k], D[k], q2, 0); if (w.L > 1.6 || q.e === 'liso') ALTOS[q.e](w, V[k], D[k], q, y, H, r);
      if (q.toldo) for (let t = 1.5; t < w.L; t += 3.4) w.caja(V[k], q.toldo, t - 1.5, t + 1.5, y + 1.5, y + 1.65, .1, 1.7);
    }
    const m = f.ar.reduce((a, b) => Math.hypot(b[2] - b[0], b[3] - b[1]) > Math.hypot(a[2] - a[0], a[3] - a[1]) ? b : a), w = pared(...m, e.y0), ya = q.a ? w.suelo(w.L / 2) + q.a[1] + q.a[2] : 0;
    if (q === MERCADO) mercado(w, f, e, V[k], D[k], letras, SER);
    if (e.n === 'Hotel Balmoral') {                // torre acanalada, balcones curvos y murales
      const t0 = w.t(432.6), t1 = w.t(441), a = Math.min(t0, t1), b = Math.max(t0, t1); w.caja(V[k], '#d9662a', a, b, ya + 1, H + .8, .1, 1.35, ONDA); w.caja(D[k], '#d9662a', a, b, w.suelo(b) - .5, ya + 1, .1, .5, ONDA); letras.push([w, 'BALMORAL', (a + b) / 2, 9.5, 1.15, 9.5, '#3a2a20', SER, 1.4]);
      const c = w.t(453); for (let y = ya + .2; y < H - 1; y += 3.1) for (let i = 0; i < 6; i++) { const u = (i + .5) / 6 * 2 - 1, s = 1.2 + 1.1 * Math.sqrt(1 - u * u); w.caja(V[k], '#d9662a', c + u * 3.6 - .6, c + u * 3.6 + .6, y, y + 1.1, 1, s); w.caja(D[k], '#4f7434', c + u * 3.6 - .55, c + u * 3.6 + .55, y + 1.1, y + 1.45, 1, s - .1); }
    }
    if (e.n === 'Hotel Presidente') { const c = w.t(443); w.caja(D[k], '#4f7a34', c - 2.3, c + 2.3, ya + .4, H - .4, .1, .45); w.plano(D[k], '#8f6236', c - 1, c + 1, ya + .4, H - .4, .5); for (let i = 0; i < 26; i++) { const y = mez(ya + .6, H - 1.6, i / 26); w.plano(D[k], ['#a9743f', '#6f4524', '#c4925a', '#5a3820'][i % 4], c - .9 + (i * 37 % 10) / 14, c + .1 + (i * 53 % 10) / 12, y, y + .9, .52); } }
    if (e.n === 'Edificio Cronos') w.caja(D[k], '#d8b531', w.L * .7, w.L * .98, ya + .1, ya + 1.9, .1, .5);
    if (f.S === 'N' && f.xa < 150 && f.xb > 150 && f.xb < 170) { const a = w.t(146), b = w.t(150.5), p = Math.min(a, b), s = Math.max(a, b); w.caja(D[k], '#c9c6bd', Math.max(0, p), s, ya + .1, H + .1, .1, .7); letras.push([w, 'EDIFICIO LA UNIÓN', (p + s) / 2, ya + 3.2, 3.6, .55, '#2d2f31', CON, .74]); }
    if (/^Raventós|Raventós/.test(e.n || '')) letras.push([w, 'EDIFICIO RAVENTÓS', w.L / 2, w.suelo(w.L / 2) + 3.85, 7, .6, '#4b4f51', CON, 2.34]);
  }
  if (centrales.banco) banco(por.get(centrales.banco.i), V, D, tr, letras, SER);
  mobiliario(escena, V, A, tr, mat); letreros(escena, letras);
  for (let i = 0; i < n; i++) { const x = X0 + (i + .5) * TR, z = eje(x); for (const [g, s, max] of [[V[i], true, 620], [D[i], false, 430], [A[i], true, 300]]) { const m = monta(escena, g, mat, s); if (m) trozos.push({ m, x, z, max }); } }
  U.uLuz.value.needsUpdate = true;
}
function mercado(w, f, e, V, D, letras, SER) {    // zócalo café, parapeto escalonado y portón de 1880 en la esquina
  for (let t = 0; t < w.L; t += 6) { const b = Math.min(w.L, t + 6); w.plano(D, '#5f3f39', t, b, w.suelo(t) - .5, w.suelo((t + b) / 2) + .7, .2); }
  const y = w.suelo(w.L / 2), o = w.t(-317) > w.t(-240) ? w.L : 0, g = o ? -1 : 1; for (let i = 0; i < 4; i++) w.caja(V, '#8cc3bb', Math.min(o + g * i * 3, o + g * (i + 1) * 3), Math.max(o + g * i * 3, o + g * (i + 1) * 3), y + 5, y + 8 - i * .7, -.2, .3);
  const c = f.ar.filter(a => (a[0] + a[2]) / 2 < -310).sort((a, b) => a[0] - b[0])[0]; if (!c) return; const q = pared(...c, e.y0), s = q.suelo(q.L / 2), m = q.L / 2;
  q.caja(V, '#8cc3bb', 0, q.L, s - .8, s + 7.4, .05, .45); q.caja(D, '#6aa9a0', -.1, q.L + .1, s + 7.4, s + 7.6, .05, .6); q.plano(D, '#1f2224', m - 1.9, m + 1.9, s, s + 4.1, .48); for (let t = -1.8; t < 1.9; t += .3) q.plano(D, '#3b4043', m + t - .03, m + t + .03, s + 2.4, s + 4, .5); q.plano(D, '#5f3f39', 0, q.L, s - .5, s + .7, .47);
  letras.push([q, '1880', m, s + 5.9, 2.4, .95, '#6b4a26', SER, .5], [q, 'MERCADO CENTRAL', m, s + 5.05, Math.min(5, q.L - .4), .62, '#6b4a26', SER, .5]);
}
function banco(e, V, D, tr, letras, SER) {        // Banco Central: base blanca con rejas y torre de franjas verticales
  if (!e) return; const p = e.an[0], k = tr(e.cx), r = azar(3), g = altura(e.cx, e.b[3] + 2) - e.y0;
  for (let i = 0; i < p.length; i += 2) { const j = (i + 2) % p.length, w = pared(p[i], p[i + 1], p[j], p[j + 1], e.y0); if (w.L < 4) continue; w.caja(D[k], '#dfe1e0', 0, w.L, g - 1.5, e.H, 0, .2, 0, false); const n = Math.max(3, Math.round(w.L / 5) | 1), b = w.L / n;
    for (let q = 0; q < n; q++) if (q % 2 === 0) for (let y = g + 9; y < e.H - 2; y += 3) w.plano(D[k], '#3a4247', q * b + .15, (q + 1) * b - .15, y + .25, y + 2.75, .24, r() < .3 ? .4 : 0);
    w.caja(V[k], '#eceae4', -.5, w.L + .5, g - 1, g + 8, .1, 1.4); for (let t = 1.6; t < w.L - 1.4; t += 3.4) { w.plano(D[k], '#2f3538', t, t + 2.2, g + .6, g + 6, 1.45, .3); w.plano(D[k], '#60686b', t + 1.05, t + 1.15, g + .6, g + 6, 1.48); } w.caja(V[k], '#cfd1cf', 0, w.L, e.H - .5, e.H + .6, .1, .5); if (w.nz > .8) letras.push([w, 'BANCO CENTRAL DE COSTA RICA', w.L / 2, g + 6.7, 17, .8, '#4a4d4f', SER, 1.46]); }
}

// ---------- mobiliario
function mobiliario(escena, V, A, tr, mat) {
  const r = azar(21), VF = '#2f4a43', PI2 = PI * 2, solido = (x, z, q) => M.troncos.mete({ x, z, r: q }, x - q - 1, z - q - 1, x + q + 1, z + q + 1);
  const pon = (x, l, giro = 0) => { const p = en(x, l), g = A[tr(x)]; g.mt.makeRotationY(-RUMBO - giro).setPosition(p[0], altura(...p), p[1]); g.w = p; return g; };
  const lote = (g, L, luz) => { const im = new THREE.InstancedMesh(g.geo(), mat, L.length), m = new THREE.Matrix4(); L.forEach(([x, l, a], i) => { const p = en(x, l); im.setMatrixAt(i, m.makeRotationY(-RUMBO - (a || 0)).setPosition(p[0], altura(...p), p[1])); solido(...p, .17); if (luz) M.luz(...p, luz); }); im.castShadow = true; im.computeBoundingSphere(); escena.add(im); };
  // faroles de tres faroles al centro del bulevar
  const f = new Malla(); f.cil(VF, 0, -.3, 0, .26, 1.1, .15, 8); f.cil(VF, 0, .75, 0, .19, .22, .19, 8); f.cil(VF, 0, .9, 0, .09, 3.5, .07, 6); f.caja(VF, 0, 3.75, 0, .07, .07, 1.7); f.caja(VF, 0, 3.35, 0, .05, .05, 1.1);
  for (const [z, y] of [[-.8, 3.85], [0, 4.4], [.8, 3.85]]) { f.pon(new THREE.CylinderGeometry(.21, .13, .46, 6, 1, true), '#f3ead0', 0, y + .23, z, 0, 1); f.pon(new THREE.ConeGeometry(.27, .26, 6), VF, 0, y + .58, z); } const L = []; for (let x = X0 + 14; x < XB - 6; x += 27) if (libre(x, 2.5) && !(x > 218 && x < 236)) L.push([x, x > 236 && x < 325 ? -1.6 : 1.2]); lote(f, L);   // la luz del bulevar ya viene horneada en el suelo
  // luminarias de cuello curvo en el tramo con tránsito
  const c = new Malla(); c.cil(NE, 0, -.3, 0, .1, 6.2, .06, 7); for (let i = 0; i < 5; i++) { const a = i / 5 * PI, b = (i + 1) / 5 * PI, y = 5.9 + (Math.sin(a) + Math.sin(b)) * .35, z = -.7 + (Math.cos(a) + Math.cos(b)) * .35; c.pon(new THREE.BoxGeometry(.06, .06, .5), NE, 0, y, z, 0, 0, 1, 1, 1, Math.atan2(-Math.cos((a + b) / 2), -Math.sin((a + b) / 2))); } c.pon(new THREE.ConeGeometry(.34, .3, 9, 1, true), NE, 0, 5.75, -1.4); c.cil('#fff0cf', 0, 5.6, -1.4, .15, .08, .15, 7, 1);
  const K = []; for (let x = XB + 14; x < X1 - 6; x += 26) if (libre(x, 2)) K.push([x, 4.2, 0], [x + 11 < X1 - 6 && libre(x + 11, 2) ? x + 11 : x, -4.2, PI]); lote(c, K, 32);
  // maceteros troncocónicos con arbolito
  const hoja = (g, x, y, z, q, ey, d = 1) => { const o = new THREE.IcosahedronGeometry(q, d), p = o.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .16 * Math.sin(p.getX(i) * 9 + p.getY(i) * 7) * Math.cos(p.getZ(i) * 8); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } const N = o.attributes.normal, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); v.y += .25; v.normalize(); N.setXYZ(i, v.x, v.y, v.z); } g.pon(o, r() < .5 ? '#41612c' : '#4d7033', x, y, z, r() * 6, HOJA, 1, ey, 1); };
  for (const [x, l, an, h] of [[-302, 1.6], [-210, 2], [-160, 2.2], [-72, 2.6], [-23, 2.4], [30, 2.2], [36, 2.2], [73, 2], [108, 2], [164, 2.6, 1.25, .95], [169, 2.4, 1.25, .95], [216, 2.6, 1, .95], [344, 1.8, 1, .95], [396, 2.4, 1, .95], [404, 2.2, 1, .95], [450, 2, 1, .95], [454.5, 2, 1, .95], [493, 2, 1.05, .95], [498, 2, 1.05, .95]]) { const g = pon(x, l), a = an || .72, b = h || 1.15; g.cil('#8f897e', 0, -.15, 0, a * .68, b + .15, a, 14); g.pon(new THREE.CircleGeometry(a * .9, 12).rotateX(-PI / 2), '#4a3f33', 0, b + .01, 0); hoja(g, 0, b + .1, 0, a * .75, .35, 0); g.cil('#6b5642', 0, b, 0, .05, 1.5, .035, 5); for (let k = 0; k < 4; k++) hoja(g, Math.cos(k * 1.7) * .42, b + 1.5 + k * .22, Math.sin(k * 1.7) * .42, .58, .75); solido(...g.w, a); }
  // laureles recortados con banca circular
  for (const [x, l, q] of [[-97, -.5, 2.3], [5, .4, 2.6], [188, 2.4, 2.9], [370, 2.2, 2.7], [484, .8, 2.1]]) { const g = pon(x, l); g.cil('#8d877c', 0, -.2, 0, 1.45, .65, 1.5, 18); g.cil('#5d5043', 0, .45, 0, 1.15, .03, 1.15, 14); g.cil('#6d5a48', 0, .4, 0, .24, 2.1, .17, 7); for (let k = 0; k < 3; k++) g.pon(new THREE.CylinderGeometry(.07, .12, 1.5, 5), '#6d5a48', Math.cos(k * 2.1) * .4, 2.8, Math.sin(k * 2.1) * .4, -k * 2.1, 0, 1, 1, 1, 0, -.55); hoja(g, 0, 2.6 + q * .72, 0, q, .8, 3); solido(...g.w, 1.5); }
  // reloj con fuente de cuatro lóbulos, regalo a la entrada de la Plaza de la Cultura
  { const g = pon(227, 1.6), P = '#5e574f', P2 = '#6e665c', x = V[tr(227)]; for (let k = 0; k < 4; k++) { const a = k * PI / 2; g.cil(P, Math.cos(a) * 1.35, -.3, Math.sin(a) * 1.35, 1.2, 1, 1.12, 16); g.cil(P2, Math.cos(a) * 1.35, .66, Math.sin(a) * 1.35, 1.22, .1, 1.22, 16); g.cil('#6f8a90', Math.cos(a) * 1.35, .72, Math.sin(a) * 1.35, .95, .06, .95, 14); } g.caja(P, 0, -.3, 0, 2.7, 1, 2.7); g.caja('#6f8a90', 0, .7, 0, 2.3, .07, 2.3);
    g.caja(P2, 0, .5, 0, 1.2, 1, 1.2); g.caja(P, 0, 1.5, 0, .98, .25, .98); g.pon(new THREE.CylinderGeometry(.5, .62, 3.3, 4).rotateY(PI / 4), P, 0, 3.3, 0); g.caja(P2, 0, 2.7, 0, 1.12, .55, 1.12); g.caja(P2, 0, 4.9, 0, 1, .2, 1); g.caja('#36322e', 0, 5.1, 0, 1.12, 1.15, 1.12); g.caja(P, 0, 6.25, 0, 1.4, .16, 1.4); g.pon(new THREE.ConeGeometry(.8, .4, 4).rotateY(PI / 4), P, 0, 6.6, 0);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2, s = Math.sin(a), q = Math.cos(a); g.pon(new THREE.CircleGeometry(.44, 18), '#ece8db', s * .57, 5.68, q * .57, a, .6); g.pon(new THREE.BoxGeometry(.045, .34, .02), '#1c1b1a', s * .59, 5.83, q * .59, a); g.pon(new THREE.BoxGeometry(.24, .045, .02), '#1c1b1a', s * .59 + q * .1, 5.68, q * .59 - s * .1, a); g.pon(new THREE.SphereGeometry(.2, 8, 6), P2, s * .62, 3, q * .62); g.pon(new THREE.CylinderGeometry(.018, .03, 1.15, 4), '#cfe0e4', s * 1.05, 2.45, q * 1.05, a, 0, 1, 1, 1, .85); } solido(...g.w, 2.35); }
  // quioscos octogonales del Banco Central
  for (const [x, z] of SUELTOS.slice(0, 2)) { const g = V[tr(x)], C = '#4d5a62'; g.mt.makeRotationY(-RUMBO).setPosition(x, altura(x, z), z); g.cil('#a7a299', 0, -.6, 0, 3, .9, 3, 8); g.cil('#27384c', 0, .3, 0, 1.9, 2.5, 1.9, 8); for (let k = 0; k < 8; k++) { const a = k * PI / 4 + PI / 8; g.cil(C, Math.cos(a) * 2.75, .3, Math.sin(a) * 2.75, .06, 2.5, .06, 5); } g.cil(C, 0, 2.75, 0, 3.35, .28, 3.35, 8); g.pon(new THREE.CylinderGeometry(1.15, 3.3, .95, 8), '#97a0a3', 0, 3.5, 0); g.cil(C, 0, 3.95, 0, .95, .45, .95, 8); g.pon(new THREE.ConeGeometry(1.45, .55, 8), '#8a9397', 0, 4.65, 0); g.cil(C, 0, 4.9, 0, .05, .5, .02, 5); solido(x, z, 2.9); }
  // verja, setos y figura de bronce junto al jardín del Banco Central
  for (let x = -110; x < -66; x += .55) { const g = pon(x, -9.2); if (Math.round(x * 100) % 440 === 0) g.caja('#6e767a', 0, -.3, 0, .35, 3, .35); g.caja('#59646a', 0, 0, 0, .07, 2.4, .07); } for (let x = -108; x < -66; x += 4) { const g = pon(x, -9.2); for (const y of [.35, 2.1]) g.caja('#59646a', 0, y, 0, 4.1, .08, .06); }
  for (const [a, b, l0, l1] of JARDIN) for (let i = 0; i < (b - a) * 1.1; i++) { const g = pon(mez(a + .8, b - .8, r()), mez(l0 - .8, l1 + .6, r())); hoja(g, 0, .3, 0, .5 + r() * .4, .8, 0); }
  { const g = pon(-73, -3.6, .6), B = '#3d3730'; g.caja('#8d877c', 0, -.2, 0, 1.1, .35, 1.1); for (const s of [-1, 1]) g.cil(B, 0, .15, s * .2, .2, .9, .26, 8); g.pon(new THREE.SphereGeometry(.5, 12, 8), B, 0, 1.15, 0, 0, 0, .9, .85, 1.05); g.pon(new THREE.SphereGeometry(.4, 10, 8), B, .04, 1.62, 0, 0, 0, 1, .8, 1); g.pon(new THREE.SphereGeometry(.2, 10, 8), B, 0, 2.1, 0); for (const s of [-1, 1]) g.pon(new THREE.CapsuleGeometry(.12, .55, 3, 7), B, 0, 1.45, s * .52, 0, 0, 1, 1, 1, s * -.25); solido(...g.w, .6); }
  // vaca pintada y ave azul
  { const g = pon(38.5, 3, .25), C = ['#d9482b', '#e8e4da', '#38a6cf', '#e09a2b', '#27303a']; g.caja('#8f8b82', 0, -.1, 0, 2.7, .3, 1.2); g.pon(new THREE.CapsuleGeometry(.38, 1, 4, 10), C[1], 0, 1.15, 0, 0, 0, 1, 1, 1.02, 0, PI / 2); for (const [x, y, z, q, k] of [[-.4, 1.25, .2, .3, 0], [.3, 1.2, -.22, .3, 2], [.1, 1.4, .1, .28, 3], [-.6, 1.1, -.15, .3, 4], [.5, 1.25, .2, .24, 0]]) g.pon(new THREE.SphereGeometry(q, 8, 6), C[k], x, y, z); [[-.6, -.22], [-.6, .22], [.6, -.22], [.6, .22]].forEach(([x, z], i) => g.cil(C[(i * 2) % 5], x, .2, z, .08, .75, .12, 6)); g.pon(new THREE.BoxGeometry(.6, .34, .32), C[0], 1.2, 1.35, 0, 0, 0, 1, 1, 1, 0, -.35); for (const s of [-1, 1]) { g.pon(new THREE.ConeGeometry(.05, .2, 5), C[3], 1, 1.62, s * .14); g.caja(C[4], .95, 1.42, s * .24, .1, .08, .2); } solido(...g.w, 1.2); }
  { const g = pon(-275, 1.4), C = '#2f86c4'; g.caja('#99948a', 0, -.2, 0, 1.5, .85, 1.1); g.pon(new THREE.SphereGeometry(.34, 10, 8), C, 0, 1.02, 0, 0, 0, .85, 1.15, .6); g.pon(new THREE.SphereGeometry(.24, 10, 8), C, -.12, 1.55, 0); g.pon(new THREE.ConeGeometry(.07, .3, 6), '#1c2b38', -.45, 1.55, 0, 0, 0, 1, 1, 1, 0, PI / 2); g.pon(new THREE.TorusGeometry(.24, .07, 6, 12, 4), '#17212b', .45, 1.05, 0); for (let k = 0; k < 3; k++) g.pon(new THREE.ConeGeometry(.09, .34, 5), C, -.02 + k * .1, 1.84 - k * .05, 0, 0, 0, 1, 1, 1, 0, -.25 * k); solido(...g.w, .8); }
  // tótems informativos, estacionamientos de bicicleta y basureros
  for (const [x, l] of [[-268, 2.4], [-112, 1.6], [207, 2.9], [378, 2.4], [636, 4.6]]) { const g = pon(x, l); g.caja('#4c5256', 0, -.1, 0, .32, 2.6, 1.05); for (const s of [-1, 1]) { g.caja('#15181b', s * .165, .55, 0, .02, 1.75, .85); g.caja('#5aa0c0', s * .18, .7, 0, .01, 1.2, .74, 0, .9); g.caja('#6f9f4a', s * .182, .7, 0, .012, .45, .74, 0, .9); } solido(...g.w, .5); }
  for (const x of [-249, -152, 105, 205, 509, 652]) for (const o of [0, .9]) { const g = pon(x + o, x > XB ? -4.5 : 2.6), C = '#a3a6a8'; for (const s of [-1, 1]) g.cil(C, 0, 0, s * .32, .03, .7, .03, 5); g.pon(new THREE.TorusGeometry(.32, .03, 5, 9, PI).rotateY(PI / 2), C, 0, .7, 0); }
  for (const [x, l] of [[-226, 2.5], [-60, 3], [47, 3.6], [436.5, 1.9], [507.5, 2.4]]) { const g = pon(x, l); g.cil('#6b6f72', 0, 0, 0, .24, .8, .29, 10); g.cil('#2a2c2e', 0, .78, 0, .24, .03, .24, 10); }
  // jardineras y paradas del tramo con tránsito
  for (const x of [527, 561, 589, 623]) { const g = pon(x, 4.6); g.caja('#c9c7c0', 0, -.2, 0, 2.2, .75, .75); g.caja('#4a3f33', 0, .5, 0, 1.9, .06, .5); hoja(g, 0, .8, 0, .4, .9, 0); solido(...g.w, .6); solido(...en(x + .7, 4.6), .5); solido(...en(x - .7, 4.6), .5); }
  for (const [x, l] of [[655, 4.7], [667, 4.7], [690, 4.7], [657, -4.8], [671, -4.8], [684, -4.8]]) { const g = pon(x, l); for (const [a, b, u, v] of [[0, .75, 2.8, .16], [0, -.75, 2.8, .16], [1.4, 0, .16, 1.6], [-1.4, 0, .16, 1.6]]) g.caja('#a5503f', a, -.1, b, u, .36, v); g.caja('#6b5a3f', 0, -.1, 0, 2.7, .25, 1.4); }
  for (const x of [644, 676.5]) { const g = pon(x, 5), C = '#7d8386'; for (const o of [-1.9, 1.9]) { g.caja(C, o, -.1, .5, .16, 2.6, .16); solido(...en(x + o, 5.5), .2); } g.caja('#4b4f52', 0, 2.05, .5, 3.9, .3, .05); for (let k = 0; k < 4; k++) g.pon(new THREE.BoxGeometry(4.8, .05, .6), '#b7bdb9', 0, 2.62 + .16 * Math.sin((k + .5) / 4 * PI), -.85 + k * .55, 0, 0, 1, 1, 1, (1.5 - k) * -.13); g.caja('#5b5f62', 0, .42, .4, 3.5, .08, .42); for (const o of [-1.2, 0, 1.2]) g.caja('#5b5f62', o, 0, .4, .08, .42, .3); }
}
