// Tránsito: cada vehículo sigue su carril por una trayectoria continua, guarda distancia (modelo IDM),
// respeta semáforos y prioridades, cambia de carril, rodea obstáculos y reacciona a los choques.
import * as THREE from 'three';
import { M, U, lim, giro, altura, enTramo } from './base.js';
import { edificioEn } from './edificios.js';
import { CARRIL } from './escala.js';
import { creaAuto, posa, fase, pintura, TIPOS, ruedasDe } from './vida.js';
import { gente } from './gente.js';
const PI = Math.PI, azarE = l => l[Math.random() * l.length | 0];
export const autos = [];
export const eventos = { bocina: null };           // el juego conecta aquí el sonido
export const masa = a => a.tipo === 'moto' ? .3 : a.tipo === 'bus' ? 8 : a.tipo === 'camion' ? 5 : a.tipo === 'suv' || a.tipo === 'pickup' ? 1.5 : 1.1;
const ACE = { moto: 3, bus: 1.2, camion: 1.3 }, alAzar = () => { const r = Math.random(); return r < .3 ? 'sedan' : r < .47 ? 'taxi' : r < .62 ? 'hatch' : r < .76 ? 'suv' : r < .84 ? 'pickup' : r < .9 ? 'bus' : r < .93 ? 'camion' : 'moto'; };
const nCarriles = s => s.uno ? Math.max(1, Math.floor(s.w / CARRIL)) : s.w >= 4 * CARRIL ? 2 : 1;   // doble sentido: carriles de cada lado
const lateral = (s, k) => { const n = nCarriles(s); if (!s.uno) return (Math.min(k, n - 1) + .5) * s.w / 2 / n; return -s.w / 2 + (Math.min(k, n - 1) + .5) * s.w / n; };
const fin = (s, dir) => dir > 0 ? s.b : s.a;

// ---------- trayectoria
function enCarril(s, dir, car, d, o) { enTramo(s, dir > 0 ? d : s.L - d, o); if (dir < 0) o.a += PI; o.x -= Math.sin(o.a) * car; o.z += Math.cos(o.a) * car; return o; }
function curva(a) {                                // empalme suave entre el tramo actual y el siguiente
  const n = a.sig, q = Math.min(Math.abs(a.ang) > 2.6 ? 5 : lim(3 + n.w * .5, 5, 9), a.s.L * .45, n.L * .45), p = enCarril(a.s, a.dir, a.car, a.s.L - q, {}), r = enCarril(n, a.sdir, a.scar, q, {});
  const c1 = Math.cos(p.a), s1 = Math.sin(p.a), c2 = Math.cos(r.a), s2 = Math.sin(r.a), D = c1 * s2 - s1 * c2; let cx = (p.x + r.x) / 2, cz = (p.z + r.z) / 2;
  if (Math.abs(D) > .15) { const t = ((r.x - p.x) * s2 - (r.z - p.z) * c2) / D, u = ((r.x - p.x) * s1 - (r.z - p.z) * c1) / D; if (t > 0 && u < 0 && t < q * 2.5 && u > -q * 2.5) { cx = p.x + c1 * t; cz = p.z + s1 * t; } }
  return { q, x0: p.x, z0: p.z, x1: cx, z1: cz, x2: r.x, z2: r.z };
}
function bez(c, t, o) { const u = 1 - t; o.x = u * u * c.x0 + 2 * u * t * c.x1 + t * t * c.x2; o.z = u * u * c.z0 + 2 * u * t * c.z1 + t * t * c.z2; o.a = Math.atan2(u * (c.z1 - c.z0) + t * (c.z2 - c.z1), u * (c.x1 - c.x0) + t * (c.x2 - c.x1)); return o; }
function camino(a, d, o) {
  const L = a.s.L; if (a.ent && d < a.ent.q) { if (d > -a.ent.q) return bez(a.ent, .5 + d / (2 * a.ent.q), o); return a.pre ? enCarril(a.pre.s, a.pre.dir, a.pre.car, a.pre.s.L + d, o) : enCarril(a.s, a.dir, a.car, 0, o); }
  if (a.sal && d > L - a.sal.q) return d < L + a.sal.q ? bez(a.sal, (d - L + a.sal.q) / (2 * a.sal.q), o) : enCarril(a.sig, a.sdir, a.scar, d - L, o);
  if (d < 0 || d > L) { enCarril(a.s, a.dir, a.car, d < 0 ? 0 : L, o); const e = d < 0 ? d : d - L; o.x += Math.cos(o.a) * e; o.z += Math.sin(o.a) * e; return o; } return enCarril(a.s, a.dir, a.car, d, o);
}
function elige(a) {                                // decide con anticipación por dónde sigue
  const n = fin(a.s, a.dir), o = {}; a.sal = null; a.sig = null; const ops = M.sal[n].filter(s => s !== a.s && s.c < 7 && s.L > 3 && (!s.uno || s.a === n) && !(a.tipo === 'bus' && s.w < 5.5)); enTramo(a.s, a.dir > 0 ? a.s.L : 0, o); const r = a.dir > 0 ? o.a : o.a + PI;
  if (!ops.length) { if (a.s.uno) return; a.sig = a.s; a.sdir = -a.dir; a.ang = PI; a.scar = lateral(a.s, 0); a.sk = 0; return; }
  const l = ops.map(s => { const ini = s.a === n; enTramo(s, ini ? 0 : s.L, o); const g = giro(r, ini ? o.a : o.a + PI), q = Math.abs(g); return { s, g, p: (q > 2.5 ? .01 : q < .5 ? 5 : 1.3) * (s.c < 5 ? 1.5 : .5) }; }); let t = Math.random() * l.reduce((x, e) => x + e.p, 0), e = l[0]; for (const x of l) { e = x; if ((t -= x.p) <= 0) break; }
  a.sig = e.s; a.sdir = e.s.a === n ? 1 : -1; a.ang = e.g; const m = nCarriles(e.s); a.sk = e.g > .5 ? m - 1 : e.g < -.5 ? 0 : Math.min(m - 1, a.k); a.scar = lateral(e.s, a.sk);
}
function entra(a, sobra) { a.pre = { s: a.s, dir: a.dir, car: a.car }; a.ent = a.sal; a.s = a.sig; a.dir = a.sdir; a.k = a.sk; a.car = a.carQ = a.scar; a.d = sobra; a.rod = 0; elige(a); const s = a.s; a.par = a.tipo === 'bus' && s.L > 60 && s.c < 5 && Math.random() < .4 ? s.L * .5 : 0; }
function nace(a, x, z, min, max, vista) {
  const o = {}; for (let k = 0; k < 14; k++) { const q = Math.random() * PI * 2, d = min + Math.random() * (max - min); if (vista !== null && d < 190 && Math.cos(q - vista) > .2) continue; const l = M.rc.busca(x + Math.cos(q) * d, z + Math.sin(q) * d).filter(s => s.c < 5 && s.L > 18 && (a.tipo !== 'bus' || s.c < 4 && s.w > 6)); if (!l.length) continue;
    const s = azarE(l), dir = s.uno || Math.random() < .5 ? 1 : -1, kc = Math.random() * nCarriles(s) | 0, dd = 5 + Math.random() * (s.L * .75 - 5); enCarril(s, dir, lateral(s, kc), dd, o); if (Math.hypot(o.x - x, o.z - z) < min * .7 || edificioEn(o.x, o.z) || autos.some(b => b !== a && b.s && Math.hypot(b.x - o.x, b.z - o.z) < 9 + (a.L + b.L) / 2)) continue;
    Object.assign(a, { s, dir, k: kc, car: lateral(s, kc), carQ: lateral(s, kc), d: dd, x: o.x, z: o.z, a: o.a, v: 5, esp: 0, ox: 0, oz: 0, oa: 0, lib: 0, det: 0, rod: 0, par: 0, ent: null, pre: null, ac: 0, fan: 0, w: 0 }); elige(a); a.m.visible = true; return true;
  } a.s = null; a.m.visible = false; return false;
}
export function creaTransito(escena, n) { for (let i = 0; i < n; i++) { const t = alAzar(), a = creaAuto(escena, t, pintura(t)); a.m.visible = false; a.s = null; a.vc = 8.5 + Math.random() * 4.5; a.T = 1 + Math.random() * .7; autos.push(a); } }

// ---------- choques: por un momento el vehículo es un cuerpo libre que derrapa y luego se reincorpora
export function empuja(o, ix, iz, brazo) { const m = masa(o); if (!(o.lib > 0)) { o.vx = Math.cos(o.a) * o.v; o.vz = Math.sin(o.a) * o.v; o.w = 0; } o.vx += ix / m; o.vz += iz / m; o.w = lim((o.w || 0) + brazo / m, -3, 3); o.lib = 1.8; o.det = 3; }
export function derrapa(o, dt) {
  const c = Math.cos(o.a), s = Math.sin(o.a); let f = o.vx * c + o.vz * s, l = -o.vx * s + o.vz * c; f -= Math.sign(f) * Math.min(Math.abs(f), 3.5 * dt); l -= Math.sign(l) * Math.min(Math.abs(l), 7 * dt); o.vx = f * c - l * s; o.vz = f * s + l * c; o.w *= Math.exp(-dt * 2.2);
  const nx = o.x + o.vx * dt, nz = o.z + o.vz * dt, q = o.L * .4; if ([-q, 0, q].some(e => edificioEn(nx + c * e, nz + s * e) || M.pisos.length && altura(nx + c * e, nz + s * e) - altura(o.x + c * e, o.z + s * e) > .5)) { o.vx *= -.2; o.vz *= -.2; o.w *= .3; } else { o.x = nx; o.z = nz; o.a += o.w * dt; } o.v = f; o.lib -= dt; if (Math.hypot(o.vx, o.vz) < .15 && o.lib > .1) o.lib = .1;
}
// ---------- un paso de simulación
const cubo = new Map(), llegan = new Map(), clave = (s, dir) => s.i * 2 + (dir > 0 ? 1 : 0), mete = (m, k, v) => { const l = m.get(k); l ? l.push(v) : m.set(k, [v]); };
const cruza = (a, n) => { let w = 5; for (const s of M.sal[n]) if (s !== a.s && s.c < 7 && s.n !== a.s.n) w = Math.max(w, s.w); return w / 2; };
export function mueveTransito(dt, x, z, vista, obst, primero) {
  let nac = 0; cubo.clear(); llegan.clear(); const o = {}, o2 = {};
  for (const a of autos) { if (!a.s || Math.hypot(a.x - x, a.z - z) > 430) { if (primero || nac++ < 2) nace(a, x, z, primero ? 25 : 130, 390, primero ? null : vista); else if (a.s) { a.s = null; a.m.visible = false; } } if (!a.s) continue; mete(cubo, clave(a.s, a.dir), a); const n = fin(a.s, a.dir); if (a.s.L - a.d < 45 && M.grado[n] > 2) mete(llegan, n, a); }
  const pasos = gente.filter(p => p.s);
  autos.forEach((a, ia) => {
    if (!a.s) return; if (a.lib > 0) { derrapa(a, dt); if (a.lib <= 0) { camino(a, a.d, o); a.ox = a.x - o.x; a.oz = a.z - o.z; a.oa = giro(o.a, a.a); a.v = 0; if (Math.hypot(a.ox, a.oz) > 9) a.perdido = 1; } a.fre = true; a.inte = 2; posa(a); return; }
    const L = a.s.L, res = L - a.d, n = fin(a.s, a.dir), A = ACE[a.tipo] || 2.1, B = 3; let v0 = a.vc * (a.s.c < 3 ? 1.45 : a.s.c === 4 ? .75 : 1) * (1 - U.uMojado.value * .2), acc = 9, espera = false, lider = null, gl = 1e9, bloq = null;
    const eje = a.L * .3, recta = a.d - eje > (a.ent?.q || 0) && (!a.sal || a.d + eje < L - a.sal.q - .1); if (a.sig && res < 30 && (!a.sal || recta && a.carQ !== a.car)) a.sal = curva(a);
    const sigueA = (g, vl) => { const s = 1.8 + Math.max(0, a.v * a.T + a.v * (a.v - vl) / (2 * Math.sqrt(A * B))), k = A * (1 - (a.v / v0) ** 4 - (s / Math.max(.25, g)) ** 2); if (k < acc) acc = k; };
    // curvas: velocidad según el giro que viene
    if (a.sig && Math.abs(a.ang) > .35) { const vt = Math.abs(a.ang) > 2 ? 2.4 : a.L > 6 ? 3.2 : 4.8, dd = Math.max(0, res - (a.sal?.q || 7)); v0 = Math.min(v0, Math.sqrt(vt * vt + 3.4 * dd)); } if (a.ent && a.d < a.ent.q && Math.abs(a.angE || 0) > .35) v0 = Math.min(v0, a.L > 6 ? 3.4 : 5.2);
    camino(a, a.d, o); camino(a, a.d + 9, o2); { const g = Math.abs(giro(o.a, o2.a)); if (g > .12) v0 = Math.min(v0, Math.max(2.6, Math.sqrt(20 / g))); } v0 = Math.max(1.5, v0);
    // vehículo de adelante en mi carril o en el tramo que sigue
    for (const b of cubo.get(clave(a.s, a.dir))) if (b !== a && b.d > a.d && Math.abs(b.car - a.car) < (a.W + b.W) / 2 + .15) { const g = b.d - a.d - (a.L + b.L) / 2; if (g < gl) { gl = g; lider = b; } }
    if (a.sig && res < 45) for (const b of cubo.get(clave(a.sig, a.sdir)) || []) if (b !== a && Math.abs(b.car - a.scar) < (a.W + b.W) / 2 + .15) { const g = res + b.d - (a.L + b.L) / 2; if (g < gl) { gl = g; lider = b; } }
    if (lider && gl < 60) { sigueA(gl, lider.v); if (gl < 6 && lider.v < .5) espera = true; }
    // cruces
    if (M.grado[n] > 2 && res < 45) {
      const alto = cruza(a, n) + 2.2 + a.L / 2, r = res - alto, paro = () => { if (r > -1.6) { sigueA(Math.max(.3, r + 1.2), 0); return true; } return false; };
      if (M.sem.has(n) && L > 18) { enTramo(a.s, a.dir > 0 ? L : 0, o2); const f = fase(Math.abs(Math.cos(o2.a)) > .707 ? 0 : 1); if (f === 0 || f === 1 && r > a.v * a.v / 7) { if (paro()) a.rojo = 1; } else { a.rojo = 0; if (a.ang < -.5) for (const b of llegan.get(n) || []) if (b.s !== a.s && Math.cos(b.a - a.a) < -.7 && !(b.ang < -.5) && b.s.L - b.d < 24 && b.v > 1.2) { espera = paro() || espera; break; } } }
      else for (const b of llegan.get(n) || []) { if (b === a || b.s === a.s) continue; const rb = b.s.L - b.d, pri = b.s.c !== a.s.c ? b.s.c < a.s.c : Math.abs(rb - res) > 3 ? rb < res : autos.indexOf(b) < ia; if (pri && b.esp < 2.5 && rb / (b.v + 1) < 3.4 && res > 4) { if (paro()) espera = true; } }
      if (a.sig && r > -1 && lider && lider.s === a.sig && lider.v < 1 && lider.d < a.L + 5) paro();         // no bloquear la bocacalle
    }
    // conflictos geométricos con vehículos de otras trayectorias
    const c = Math.cos(a.a), s = Math.sin(a.a); if (!(a.fan > 0)) for (const b of autos) if (b !== a && b.s && b !== lider && !(b.s === a.s && b.dir !== a.dir)) { const dx = b.x - a.x, dz = b.z - a.z; if (dx * dx + dz * dz > 500) continue; const mia = b.s === a.s && b.dir === a.dir; if (mia && b.d < a.d) continue; const u = dx * c + dz * s, w = Math.abs(dz * c - dx * s), cr = Math.cos(b.a - a.a); if (cr < -.6 && !(b.lib > 0 || b.det > 0)) continue; const ex = Math.abs(cr) * b.L / 2 + Math.abs(Math.sin(b.a - a.a)) * b.W / 2, ew = Math.abs(Math.sin(b.a - a.a)) * b.L / 2 + Math.abs(cr) * b.W / 2; if (u > 0 && u - ex - a.L / 2 < 2 + a.v * 1.1 && w < a.W / 2 + ew + .2) { const u2 = -(dx * Math.cos(b.a) + dz * Math.sin(b.a)), el = u2 > 0 && Math.abs(dz * Math.cos(b.a) - dx * Math.sin(b.a)) < b.W / 2 + a.L / 2; if (el && ia < autos.indexOf(b)) continue; sigueA(Math.max(.2, u - ex - a.L / 2 - .3), Math.max(0, b.v * cr)); espera = true; } }
    // jugador, vehículos detenidos y peatones cruzando, medidos sobre mi trayectoria
    const lejos = 5 + a.v * 2.4 + a.L / 2, ve = (px, pz, r, vl, fijo) => { if (Math.hypot(px - a.x, pz - a.z) > lejos + r) return; for (let k = a.L * .3; k < lejos; k += 1.4) { camino(a, a.d + k, o2); if (Math.hypot(px - o2.x - (a.ox || 0) * .5, pz - o2.z - (a.oz || 0) * .5) < r + a.W / 2 + .25) { sigueA(Math.max(.2, k - a.L / 2 - r * .6), vl); espera = true; if (fijo) bloq = { x: px, z: pz, r, k }; return; } } };
    for (const b of obst) ve(b.x, b.z, b.r, Math.max(0, (b.vx || 0) * c + (b.vz || 0) * s), Math.hypot(b.vx || 0, b.vz || 0) < 1); for (const p of pasos) ve(p.x, p.z, p.cruce > 0 ? .5 : .1, 0, false);
    // parada de bus
    if (a.par && a.d < a.par + 2) { const g = a.par - a.d; a.carQ = a.s.w / 2 - a.W / 2 - .2; if (g < 40) sigueA(Math.max(.3, g + 1.2), 0); if (g < 1.6 && a.v < .4 && (a.tp = (a.tp || 0) + dt) > 5) { a.par = a.tp = 0; a.carQ = lateral(a.s, a.k); } espera = false; }
    if (acc > 8) acc = A * (1 - (a.v / v0) ** 4); if (a.det > 0) { a.det -= dt; acc = -8; }
    // carril: colocarse para girar, adelantar al lento, rodear lo que estorba
    const m = nCarriles(a.s), libre = (car, atras, frente) => cubo.get(clave(a.s, a.dir)).every(b => b === a || Math.abs(b.car - car) > (a.W + b.W) / 2 + .3 && Math.abs(b.carQ - car) > 1 || b.d < a.d - atras - (a.L + b.L) / 2 || b.d > a.d + frente + (a.L + b.L) / 2);
    a.tc = (a.tc || 0) - dt; if (!a.par && !a.rod && m > 1 && a.tc < 0 && res > 24 && a.v > 1.5) { let k = a.k; if (res < 90 && a.sig && Math.abs(a.ang) > .5) k += Math.sign((a.ang > 0 ? m - 1 : 0) - k); else if (lider && gl < 20 && lider.v < v0 * .65) k += k > 0 && libre(lateral(a.s, k - 1), 5, 14) ? -1 : k < m - 1 ? 1 : 0; if (k !== a.k && k >= 0 && k < m && libre(lateral(a.s, k), 5 + a.v * .4, 7)) { a.k = k; a.carQ = lateral(a.s, k); a.tc = 5; } else a.tc = .5; }
    if (bloq && a.v < 1) { a.tb = (a.tb || 0) + dt; if (a.tb > 1.6 && !(a.pito > U.uTiempo.value)) { a.pito = U.uTiempo.value + 5 + Math.random() * 5; eventos.bocina?.(a); } if (a.tb > 2.6 && !a.rod && res > 14) { const w = (bloq.z - a.z) * c - (bloq.x - a.x) * s, pasa = bloq.r + a.W / 2 + .55, t = [a.car + w - pasa, a.car + w + pasa].filter(q => q > -a.s.w / 2 + a.W / 2 - (a.s.uno ? .2 : 0) && q < a.s.w / 2 - a.W / 2 + .9).sort((p, q) => Math.abs(p - a.car) - Math.abs(q - a.car)).find(q => libre(q, 4, 9) && (a.s.uno || q > a.W / 2 || !(cubo.get(clave(a.s, -a.dir)) || []).some(b => { const g = (L - b.d) - a.d; return g > -4 && g < 38; }))); if (t !== undefined) { a.rod = a.d + bloq.k + a.L + 5; a.carQ = t; } } } else a.tb = 0;
    if (a.rod && a.d > a.rod) { a.rod = 0; a.carQ = lateral(a.s, a.k); } if (a.rod && !bloq && a.v < 1.6) acc = Math.max(acc, .8); if (a.rod && recta && Math.abs(a.carQ - a.car) > .3) { a.car += lim(a.carQ - a.car, -.9 * dt, .9 * dt); if (bloq && bloq.k > a.L / 2 + 1.2) acc = Math.max(acc, a.v < .8 ? .7 : 0); }
    if (recta) a.car += lim(a.carQ - a.car, -1.25 * dt, 1.25 * dt) * Math.min(1, a.v / 2.5);
    // atascos sin salida: lejos se recicla, cerca se abre paso
    a.esp = a.v < .35 && (espera || a.perdido) && !a.rojo ? (a.esp || 0) + dt : Math.max(0, (a.esp || 0) - dt * 2); a.rojo = a.rojo && res < 40 ? a.rojo : 0; a.fan = (a.fan || 0) - dt; if (a.esp > 9 || a.perdido) { const lej = Math.hypot(a.x - x, a.z - z) > 60; if (lej && (Math.cos(Math.atan2(a.z - z, a.x - x) - vista) < .3 || Math.hypot(a.x - x, a.z - z) > 160)) { a.s = null; a.perdido = 0; a.m.visible = false; return; } if (a.esp > 11) { a.fan = 4; a.esp = 0; a.perdido = 0; } }
    acc = lim(acc, -8, A); a.ac += (acc - a.ac) * (1 - Math.exp(-dt * 8)); a.v = Math.max(0, a.v + acc * dt); if (a.v < .06 && acc < .05) a.v = 0; a.d += a.v * dt;
    if (a.d >= L) { if (!a.sig) { a.s = null; a.m.visible = false; return; } if (!a.sal) a.sal = curva(a); a.angE = a.ang; entra(a, a.d - L); }
    // los dos ejes van sobre la trayectoria: la carrocería gira sin patinar
    const e = a.L * .3; camino(a, a.d + e, o); const fx = o.x, fz = o.z, fa = o.a; camino(a, a.d - e, o); const k = Math.exp(-a.v * dt * .28); a.ox *= k; a.oz *= k; a.oa *= k; const h = Math.hypot(fx - o.x, fz - o.z) > .2 ? Math.atan2(fz - o.z, fx - o.x) : a.a; a.x = (fx + o.x) / 2 + a.ox; a.z = (fz + o.z) / 2 + a.oz; const an = h + a.oa; a.g = giro(a.a, an) / dt; a.a = an; a.gi = lim(giro(h, fa) * 1.4 - a.oa, -.6, .6);
    a.fre = a.ac < -.7 || a.v < .2; a.inte = a.det > 0 || a.par && a.par - a.d < 25 ? 2 : a.sig && res < 32 && Math.abs(a.ang) > .5 ? Math.sign(a.ang) : a.ent && a.d < a.ent.q && Math.abs(a.angE) > .5 ? Math.sign(a.angE) : Math.abs(a.carQ - a.car) > .5 ? Math.sign(a.carQ - a.car) : 0;
    a.cab = lim(a.cab + (lim(-a.ac * .006, -.02, .035) * -1 - a.cab) * Math.min(1, dt * 6), -.04, .04) || 0; a.lad = lim(-a.g * a.v * (a.tipo === 'moto' ? -.06 : .006), -.4, .4) || 0; posa(a);
  });
}
// ---------- ruedas que giran y luces de freno e intermitentes, instanciadas para todos
let IR, IL; const m1 = new THREE.Matrix4(), m2 = new THREE.Matrix4(), q1 = new THREE.Quaternion(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(1, 1, 1), eu = new THREE.Euler(), cl = new THREE.Color(), MAX = 80;
export function creaRodaje(escena, geo, mat) { IR = new THREE.InstancedMesh(geo, mat, MAX * 4); IL = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .11, .22), new THREE.MeshBasicMaterial(), MAX * 6); for (const m of [IR, IL]) { m.frustumCulled = false; m.count = 0; escena.add(m); } IR.castShadow = true; IL.setColorAt(0, cl.set('#fff')); }
export function animaRodaje(dt, extra) {
  let r = 0, l = 0; const pu = U.uTiempo.value * 1.5 % 1 < .55;
  for (const a of [...autos, ...extra]) { if (!a.m.visible || a.s === null && autos.includes(a) || a.tipo === 'moto' || r > MAX * 4 - 5) continue; a.rot = ((a.rot || 0) + a.v * dt / ruedasDe(a.tipo)[0][2]) % (PI * 2); a.m.updateMatrix(); for (const [x, z, R, an] of ruedasDe(a.tipo)) { q1.setFromEuler(eu.set(0, x > 0 ? -(a.gi || 0) : 0, -a.rot, 'YXZ')); m1.compose(v1.set(x, R, z), q1, v2.set(R, R, an)); IR.setMatrixAt(r++, m2.multiplyMatrices(a.m.matrix, m1)); }
    const t = TIPOS[a.tipo], y = a.L > 6 ? .95 : .74, pon = (x, z, c) => { m1.makeTranslation(x, y, z); IL.setMatrixAt(l, m2.multiplyMatrices(a.m.matrix, m1)); IL.setColorAt(l++, cl.set(c)); }; if (a.fre) for (const s of [-1, 1]) pon(-t.L / 2 - .085, s * (t.W / 2 - .3), '#ff2416'); if (a.inte && pu) for (const s of [-1, 1]) if (a.inte === 2 || a.inte === s) for (const x of [-t.L / 2 - .09, t.L / 2 + .06]) pon(x, s * (t.W / 2 - .1), '#ff9a12'); }
  IR.count = r; IL.count = l; IR.instanceMatrix.needsUpdate = IL.instanceMatrix.needsUpdate = true; if (IL.instanceColor) IL.instanceColor.needsUpdate = true;
}
