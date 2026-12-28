// Estado compartido, utilidades, carga de datos y material común.
import * as THREE from 'three';
import { PERFIL } from './perfil.js';
export const TAM = 250;                       // lado de cada sector del mapa, en metros
export const M = { listo: false };            // datos del mundo ya cargados
export const U = {                            // uniformes que comparten todos los materiales
  uNoche: { value: 0 }, uTiempo: { value: 0 }, uMojado: { value: 0 },
  uLuz: { value: null }, uCaja: { value: new THREE.Vector4() }, uCielo: { value: new THREE.Color('#9cc4e8') },
};
export const lim = (v, a, b) => v < a ? a : v > b ? b : v;
export const mez = (a, b, t) => a + (b - a) * t;
export const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const giro = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export async function cargar(avance) {
  const n = ['relieve', 'horizonte', 'calles', 'edificios', 'zonas', 'arboles', 'postes', 'rotulos', 'barrios'];
  const peso = { relieve: 423, horizonte: 50, calles: 448, edificios: 1769, zonas: 213, arboles: 173, postes: 119, rotulos: 93, barrios: 2 };
  const total = Object.values(peso).reduce((a, b) => a + b) * 1024; let leido = 0;
  await Promise.all(n.map(async k => {
    const r = await fetch(`datos/${k}.json`, { cache: 'no-cache' }); if (!r.ok) throw new Error(`No se pudo leer datos/${k}.json (${r.status})`);
    const lec = r.body.getReader(), partes = [];
    for (;;) { const { done, value } = await lec.read(); if (done) break; partes.push(value); leido += value.length; avance(Math.min(1, leido / total)); }
    M[k] = JSON.parse(await new Blob(partes).text());
  }));
  M.altoDato = M.edificios.map(e => e[1]);          // alturas tal como vienen, para saber cuáles se corrigen a mano
  const g = M.relieve[0]; M.g = g; M.alt = new Float32Array(g.nx * g.nz);
  for (let j = 0; j < g.nz; j++) for (let i = 0; i < g.nx; i++) M.alt[j * g.nx + i] = M.relieve[j + 1][i] / 10;
  g.x1 = g.x0 + (g.nx - 1) * g.paso; g.z1 = g.z0 + (g.nz - 1) * g.paso;
  U.uCaja.value.set(g.x0, g.z0, g.x1 - g.x0, g.z1 - g.z0);
  const c = M.calles.shift(); M.nombres = c.nombres; M.nodos = c.nodos.map(v => v / 10); M.sem = new Set(c.semaforos);
  M.calles = M.calles.map((r, i) => {
    const p = r[6].map(v => v / 10), ac = [0];
    for (let k = 2; k < p.length; k += 2) ac.push(ac.at(-1) + Math.hypot(p[k] - p[k - 2], p[k + 1] - p[k - 1]));
    return { i, c: r[0], w: r[1] / 10, uno: r[2], n: r[3], a: r[4], b: r[5], p, ac, L: ac.at(-1) };
  });
  M.sal = Array.from({ length: M.nodos.length / 2 }, () => []);   // tramos que tocan cada nodo
  for (const s of M.calles) { M.sal[s.a].push(s); M.sal[s.b].push(s); }
  M.grado = M.sal.map(l => l.filter(s => s.c < 7).length);
  M.relieve = null;
}
// Altura exacta de la malla del terreno (misma división en triángulos que se dibuja).
export function altura(x, z) {               // terreno más gradas y plataformas modeladas
  let h = terreno(x, z); if (M.pisos) for (const p of M.pisos) if (x > p.b[0] && x < p.b[2] && z > p.b[1] && z < p.b[3]) { const y = p.f(x, z); if (y !== null && y > h) h = y; } return h;
}
export function terreno(x, z) {
  const g = M.g, fx = lim((x - g.x0) / g.paso, 0, g.nx - 1.001), fz = lim((z - g.z0) / g.paso, 0, g.nz - 1.001);
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * g.nx + i, A = M.alt;
  const a = A[k], b = A[k + 1], c = A[k + g.nx], d = A[k + g.nx + 1];
  return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v);
}
export function enTramo(s, d, o = {}) {      // punto y rumbo a d metros del inicio del tramo
  d = lim(d, 0, s.L); let k = 1; while (k < s.ac.length - 1 && s.ac[k] < d) k++;
  const l = s.ac[k] - s.ac[k - 1] || 1, t = (d - s.ac[k - 1]) / l, i = k * 2;
  const dx = s.p[i] - s.p[i - 2], dz = s.p[i + 1] - s.p[i - 1];
  o.x = s.p[i - 2] + dx * t; o.z = s.p[i - 1] + dz * t; o.a = Math.atan2(dz, dx); return o;
}
// Índice espacial sencillo por celdas.
export class Rejilla {
  constructor(t) { this.t = t; this.m = new Map(); }
  k(i, j) { return i * 4096 + j; }
  mete(o, x0, z0, x1, z1) {
    const t = this.t; for (let i = Math.floor(x0 / t); i <= Math.floor(x1 / t); i++) for (let j = Math.floor(z0 / t); j <= Math.floor(z1 / t); j++) {
      const k = this.k(i + 2000, j + 2000); let l = this.m.get(k); if (!l) this.m.set(k, l = []); l.push(o);
    }
  }
  busca(x, z) { return this.m.get(this.k(Math.floor(x / this.t) + 2000, Math.floor(z / this.t) + 2000)) || []; }
  cerca(x, z, r) {
    const t = this.t, s = new Set(); for (let i = Math.floor((x - r) / t); i <= Math.floor((x + r) / t); i++) for (let j = Math.floor((z - r) / t); j <= Math.floor((z + r) / t); j++)
      for (const o of this.m.get(this.k(i + 2000, j + 2000)) || []) s.add(o); return s;
  }
}
export const caja2 = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } return [a, b, c, d]; };
export function dentro(p, x, z) {
  let r = false; for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2)
    if ((p[i + 1] > z) !== (p[j + 1] > z) && x < (p[j] - p[i]) * (z - p[i + 1]) / (p[j + 1] - p[i + 1]) + p[i]) r = !r; return r;
}
export const RUIDO = `
float az(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(az(i),az(i+vec2(1,0)),f.x),mix(az(i+vec2(0,1)),az(i+vec2(1,1)),f.x),f.y);}
`;
// Material de luz difusa con: color por vértice, brillo propio de noche (aEmi) y alumbrado público horneado.
export function material({ mapa = null, color = true, emi = false, frag = '', cabeza = '', vert = '', cabV = '', final = '', suelo = false, ...x } = {}) {
  const m = PERFIL.pbr ? new THREE.MeshStandardMaterial({ vertexColors: color, map: mapa, roughness: 1, metalness: 0, ...x }) : new THREE.MeshLambertMaterial({ vertexColors: color, map: mapa, ...x });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
varying vec3 vW;varying float vEmi;${emi ? 'attribute float aEmi;' : ''}${cabV}`).replace('#include <project_vertex>', `#include <project_vertex>
vec4 wp0=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp0=instanceMatrix*wp0;
#endif
vW=(modelMatrix*wp0).xyz;vEmi=${emi ? 'aEmi' : '0.'};${vert}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;varying float vEmi;uniform float uNoche,uTiempo,uMojado;uniform sampler2D uLuz;uniform vec4 uCaja;uniform vec3 uCielo;vec3 brillo=vec3(0.);float altoLuz=1.,rug=.92;
${RUIDO}${cabeza}`).replace('#include <color_fragment>', `#include <color_fragment>
${frag}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
roughnessFactor=clamp(rug*(1.-.35*uMojado),.06,1.);`).replace('#include <opaque_fragment>', `
{float l=texture2D(uLuz,(vW.xz-uCaja.xy)/uCaja.zw).r;
outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.42)*l*uNoche*1.9*altoLuz+brillo+diffuseColor.rgb*vEmi*(vEmi>1.?1.:uNoche)*1.6;
${final}}
#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => [frag, cabeza, vert, cabV, final, emi, !!mapa].join('|');
  return m;
}
// Constructor de mallas: acumula piezas con color y las une en una sola geometría.
export class Malla {
  constructor() { this.p = []; this.n = []; this.c = []; this.e = []; this.mt = new THREE.Matrix4(); this.pila = []; }
  pon(geo, color, x = 0, y = 0, z = 0, ry = 0, emi = 0, sx = 1, sy = 1, sz = 1, rx = 0, rz = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo, m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz)).premultiply(this.mt);
    const nm = new THREE.Matrix3().getNormalMatrix(m), v = new THREE.Vector3(), c = new THREE.Color(color), P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      v.fromBufferAttribute(P, i).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
      v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.n.push(v.x, v.y, v.z); this.c.push(c.r, c.g, c.b); this.e.push(emi);
    } return this;
  }
  caja(c, x, y, z, a, h, b, ry = 0, emi = 0) { return this.pon(CAJA, c, x, y + h / 2, z, ry, emi, a, h, b); }
  cil(c, x, y, z, r, h, r2 = r, lados = 10, emi = 0) { return this.pon(new THREE.CylinderGeometry(r2, r, h, lados), c, x, y + h / 2, z, 0, emi); }
  cupula(c, x, y, z, r, ey = 1) { return this.pon(new THREE.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), c, x, y, z, 0, 0, 1, ey, 1); }
  fronton(c, x, y, z, an, al, fo, ry = 0) {      // triángulo de ancho an, alto al, fondo fo
    const s = new THREE.Shape([new THREE.Vector2(-an / 2, 0), new THREE.Vector2(an / 2, 0), new THREE.Vector2(0, al)]);
    return this.pon(new THREE.ExtrudeGeometry(s, { depth: fo, bevelEnabled: false }).translate(0, 0, -fo / 2), c, x, y, z, ry);
  }
  geo() {
    const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    f('position', this.p, 3); f('normal', this.n, 3); f('color', this.c, 3); f('aEmi', this.e, 1); return g;
  }
}
const CAJA = new THREE.BoxGeometry(1, 1, 1);
