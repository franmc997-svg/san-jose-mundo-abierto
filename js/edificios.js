// Edificios: huella real extruida, techos de zinc a dos aguas y fachadas dibujadas en el sombreador.
import * as THREE from 'three';
import { esPropio } from './democracia.js';
import { M, U, TAM, azar, lim, Rejilla, caja2, dentro, altura, material } from './base.js';
const PARED = ['#e9e2d0', '#f3efe6', '#e7d3a1', '#d9b98f', '#c9d6cf', '#a9c7c4', '#e3c1a7', '#d98f6c', '#cfcac0', '#b9b4aa', '#e8dcb5', '#c7b7a3', '#efe3d6', '#9fb5bd', '#d8c9c0', '#c9856b'];
const TECHO = ['#8e3b2c', '#9a4a36', '#7c3a2d', '#a3a5a3', '#8d908f', '#b4b3ad', '#74787a', '#5f7a62', '#8b5a45', '#a65643'];
const VANO = [3.3, 3.6, 1.7, 3, 6, 5, 3, 3.4, 5, 2.2, 3, 4.2, 2.4, 3.4, 3, 3];
const FIJO = { 7: '#d9cbb0', 8: '#ece6d8', 9: '#b8b2a8', 10: '#b9c2b4', 11: '#e2b65a', 12: '#4d5a58', 13: '#f4f1ea', 14: '#8199b5', 15: '#ecc766' };

const FACHADA = `
{ float T=floor(vI.x+.5), se=floor(vI.y*512.+.5)/512., H=vI.z, ds=length(vW-cameraPosition); vec2 u=vU;
  if(vI.w>.5){ // techo
    vec2 q=vW.xz; float met=vI.w<1.5?1.:0.; float on=sin(dot(q,vec2(cos(se*6.28),sin(se*6.28)))*18.)*.5+.5;
    if(vI.w>2.5) on=sin(u.x*18.)*.5+.5;
    float f=smoothstep(120.,25.,ds); diffuseColor.rgb*=mix(1.,.82+.3*on,f*(met>.5||vI.w>2.5?1.:.12)); diffuseColor.rgb*=.8+.35*ru(q*.35)*(.6+.4*ru(q*2.)); altoLuz=.08;rug=vI.w>2.5||met>.5?.5:.95;
  } else {
    float pi=3.15; if(T==12.||T==9.)pi=3.6; if(T>=7.&&T<=8.||T==5.||T==10.)pi=4.6; float v=u.y, fl=floor(v/pi), fy=fract(v/pi), fx=fract(u.x), id=az(vec2(floor(u.x)+se*91.,fl+se*37.));
    float aax=fwidth(u.x)*.7+.004, aay=fwidth(v/pi)*.7+.004, lej=smoothstep(.55,.12,max(aax,aay)); bool lisa=u.x<0.;
    vec2 a=vec2(.22,.3),b=vec2(.78,.78); if(T==2.){a=vec2(.05,.2);b=vec2(.95,.93);} if(T==3.){a=vec2(.12,.12);b=vec2(.88,.82);} if(T==4.){a=vec2(.2,.7);b=vec2(.8,.88);} if(T==5.||T==8.){a=vec2(.36,.18);b=vec2(.64,.86);} if(T==9.){a=vec2(.3,.1);b=vec2(.62,.9);} if(T==10.||T==7.){a=vec2(.28,.16);b=vec2(.72,.82);} if(T==11.){a=vec2(.4,.3);b=vec2(.6,.72);} if(T==12.){a=vec2(.03,.06);b=vec2(.97,.95);}
    bool pb=fl<.5; float hb=az(vec2(floor(u.x)+se*17.,3.)); bool tienda=pb&&(T==1.||(T==2.&&H<40.)||T==3.&&se>.5); if(tienda){a=vec2(.06,.03);b=vec2(.94,.8);} bool puerta=pb&&T==0.&&hb<.3; if(puerta){a=vec2(.32,.0);b=vec2(.62,.7);}
    float w=smoothstep(a.x-aax,a.x+aax,fx)*smoothstep(b.x+aax,b.x-aax,fx)*smoothstep(a.y-aay,a.y+aay,fy)*smoothstep(b.y+aay,b.y-aay,fy);
    float media=(b.x-a.x)*(b.y-a.y); w=mix(media,w,lej); if(lisa||v>H-.7||v<0.)w=0.; if(T==0.&&!pb&&fy*pi+fl*pi>H-.5)w=0.;
    vec3 base=diffuseColor.rgb; base*=.9+.16*ru(vec2(u.x*2.3,v*.5)+se*50.); base*=mix(.72,1.,smoothstep(-.2,1.6,v+ru(vec2(u.x*3.,1.))*.8)); 
    float losa=smoothstep(.05+aay,.05,fy)*lej; if(T!=5.&&T!=8.&&T!=9.)base*=1.-.16*losa*step(.5,fl); if(v>H-.45)base*=1.12;
    if(T==7.||T==10.)base*=1.-.13*smoothstep(.08,.03,abs(fract(v*1.6)-.5))*lej*step(v,4.6);
    vec3 vi=normalize(vW-cameraPosition),nn=normalize(vNormal); vec3 vid=mix(vec3(.10,.13,.15),uCielo*.5,.2+.5*pow(1.-abs(vi.y*.2+dot(normalize(vViewPosition),nn)),2.)); vid*=.75+.5*id; if(T==2.)vid=mix(vid,uCielo*mix(vec3(.42,.6,.68),mix(vec3(.6,.58,.5),vec3(.36,.5,.42),step(.5,fract(se*9.))),step(.45,fract(se*5.)))*(.7+.5*ru(vec2(u.x*.6,fl*.8)+se*9.)),.5); if(T==12.)vid=mix(vid,vec3(.12,.2,.18),.6);
    vec3 dentroC=vid;
    if(tienda&&hb<.45){float cor=sin(v*42.)*.5+.5;dentroC=mix(vec3(.36,.38,.4),mix(vec3(.55),vec3(.28,.36,.5),step(.3,hb)),.5)*(.75+.35*mix(.5,cor,smoothstep(40.,8.,ds)));}
    if(puerta)dentroC=mix(vec3(.3,.17,.1),vec3(.45,.45,.43),step(.15,hb));
    if((T==0.||T==1.&&!tienda)&&fl<1.5&&!puerta){float rj=step(.86,fract(fx*24.))*smoothstep(30.,8.,ds);dentroC=mix(dentroC,vec3(.86,.85,.8),rj*.85);} // rejas
    float marco=w*(1.-smoothstep(.0,.05,min(min(fx-a.x,b.x-fx),min(fy-a.y,b.y-fy))))*lej; if(T==3.&&fy<.38&&w>.4&&!pb)dentroC=base*.85; // balcón
    diffuseColor.rgb=mix(base,dentroC,w); diffuseColor.rgb=mix(diffuseColor.rgb,base*.7,marco*.55);
    float pr=T==2.?.4:T==3.?.42:T==4.?.04:T==0.?.45:T==9.||T==12.?.3:.22; bool ab=tienda&&hb>=.45; float enc=step(1.-pr*(1.-smoothstep(.0,1.,0.)),az(vec2(id*77.,se*13.)));
    if(ab)enc=.9; if(tienda&&hb<.45||puerta)enc=0.; brillo+=mix(vec3(1.,.72,.38),vec3(.8,.9,1.),step(.6,fract(id*7.+(T==2.?.5:0.))))*enc*w*uNoche*(.22+.4*id)*(ab?.35+.75*smoothstep(.0,.8,fy)*(.55+.45*step(.3,az(floor(vec2(fx*9.,fy*6.))+floor(u.x)))):.75+.35*fy);
    rug=mix(.93,tienda&&hb<.45||puerta?.55:.12,w); altoLuz=smoothstep(11.,1.,v)*.8; if(T==7.||T==8.||T==11.||T==10.||T==5.)brillo+=base*vec3(1.,.8,.5)*uNoche*.32*smoothstep(16.,0.,v);
  }}`;
export const muros = new Rejilla(25);
export const listaE = [];
export function creaEdificios(escena, omite) {
  const mat = material({ cabV: 'attribute vec2 aU;attribute vec4 aI;varying vec2 vU;varying vec4 vI;', vert: 'vU=aU;vI=aI;', cabeza: 'varying vec2 vU;varying vec4 vI;', frag: FACHADA });
  const col = new THREE.Color(), sec = new Map();
  M.edificios.forEach((e, i) => {
    const [t, hd, n, q] = e, an = e.slice(4).map(r => r.map(v => v / 10)), b = caja2(an[0]), cx = (b[0] + b[2]) / 2, cz = (b[1] + b[3]) / 2;
    if (omite(cx, cz, n, b)) return;
    let mn = 1e9, mx = -1e9; for (let k = 0; k < an[0].length; k += 2) { const h = altura(an[0][k], an[0][k + 1]); mn = Math.min(mn, h); mx = Math.max(mx, h); }
    const y0 = (mn + mx) / 2, H = hd / 10, r = azar(i * 7 + 3), ed = { i, t, n, an, b, y0, H, cx, cz, mano: hd !== M.altoDato[i] }; listaE.push(ed);
    const ks = Math.floor((cx - M.g.x0) / TAM) + ',' + Math.floor((cz - M.g.z0) / TAM); let s = sec.get(ks); if (!s) sec.set(ks, s = { p: [], n: [], c: [], u: [], i: [], I: [] });
    const se = Math.floor(r() * 512) / 512, pon = (x, y, z, nx, ny, nz, c, u, v, k) => { s.p.push(x, y, z); s.n.push(nx, ny, nz); s.c.push(c.r, c.g, c.b); s.u.push(u, v); s.i.push(t, se, H, k); return s.p.length / 3 - 1; };
    const cp = new THREE.Color(M.tonos?.get(i) || FIJO[t] || (t === 2 && r() < .5 ? '#8d979c' : t === 5 ? (r() < .5 ? '#f1ece0' : '#e6d8b8') : t === 4 ? '#c2c4c0' : PARED[r() * PARED.length | 0])).offsetHSL(0, 0, (r() - .5) * .05);
    const alto = t === 2 || t === 3 || t === 9 || t === 12, ct = new THREE.Color(t === 7 || t === 11 ? '#8e3f2e' : t === 8 ? '#7d8784' : alto || H > 13 ? '#8b8a86' : TECHO[r() * TECHO.length | 0]);
    for (const a of an) for (let k = 0, m = a.length; k < m; k += 2) {
      const ax = a[k], az = a[k + 1], bx = a[(k + 2) % m], bz = a[(k + 3) % m], L = Math.hypot(bx - ax, bz - az); if (L < .05) continue;
      const nx = (bz - az) / L, nz = -(bx - ax) / L, nv = L < 1.3 ? 0 : Math.max(1, Math.round(L / VANO[t])), y = mn - .6 - y0, u0 = nv ? 0 : -1, off = (k / 2) * 13;
      const i0 = pon(ax, y0 + y, az, nx, 0, nz, cp, nv ? off : -1, y, 0), i1 = pon(ax, y0 + H, az, nx, 0, nz, cp, nv ? off : -1, H, 0), i2 = pon(bx, y0 + y, bz, nx, 0, nz, cp, nv ? off + nv : -1, y, 0), i3 = pon(bx, y0 + H, bz, nx, 0, nz, cp, nv ? off + nv : -1, H, 0);
      if (!esPropio(n, b)) s.I.push(i0, i1, i2, i2, i1, i3); const w = { ax, az, bx, bz, nx, nz, L, e: ed }; muros.mete(w, Math.min(ax, bx) - 2.5, Math.min(az, bz) - 2.5, Math.max(ax, bx) + 2.5, Math.max(az, bz) + 2.5);
    }
    if (esPropio(n, b)) return;
    const A = an.map(a => { const o = []; for (let k = 0; k < a.length; k += 2) o.push(new THREE.Vector2(a[k], a[k + 1])); return o; });
    const tr = THREE.ShapeUtils.triangulateShape(A[0], A.slice(1)), pl = A.flat(), i0 = s.p.length / 3; for (const p of pl) pon(p.x, y0 + H, p.y, 0, 1, 0, ct, 0, 0, alto || H > 13 ? 2 : 1);
    for (const [a, b2, c] of tr) { const cr = (pl[b2].x - pl[a].x) * (pl[c].y - pl[a].y) - (pl[b2].y - pl[a].y) * (pl[c].x - pl[a].x); cr > 0 ? s.I.push(i0 + a, i0 + c, i0 + b2) : s.I.push(i0 + a, i0 + b2, i0 + c); }
    if (q) {                                                                   // techo a dos o cuatro aguas
      const [qx, qz, qu, qv] = q.map(v => v / 10), an2 = q[4] / 1000, ca = Math.cos(an2), sa = Math.sin(an2), al = t === 5 || t === 8 ? .3 : .45, U2 = qu / 2 + al, V = qv / 2 + al, R = Math.min(qv * (t === 5 || t === 8 ? .42 : .2), t === 5 ? 7 : 3.2), hip = t < 4 && r() < .4 ? Math.min(U2 * .8, V) : 0, y1 = y0 + H - (t === 5 || t === 8 ? 0 : .12);
      const P = (u, y, v) => [qx + u * ca - v * sa, y, qz + u * sa + v * ca], cara = (ps, c, k, us) => { const a = new THREE.Vector3(...ps[0]), n1 = new THREE.Vector3(...ps[1]).sub(a).cross(new THREE.Vector3(...ps[2]).sub(a)).normalize(); if (n1.y < 0 && k) { ps.reverse(); us.reverse(); n1.negate(); } const o = ps.map((p, j) => pon(...p, n1.x, n1.y, n1.z, c, us[j], H + .3, k)); for (let j = 2; j < o.length; j++) s.I.push(o[0], o[j - 1], o[j]); };
      // si el rectángulo se sale de la huella, el techo se recorta a los muros: nada queda en el aire
      const hu = qu / 2 - .5, hv = qv / 2 - .5; let cabe = an.length === 1; for (let m = 0; cabe && m < 28; m++) { const w = (m % 7) / 3 - 1, [px, , pz] = m < 14 ? P(hu * w, 0, m < 7 ? hv : -hv) : P(m < 21 ? hu : -hu, 0, hv * w); cabe = dentro(an[0], px, pz); }
      if (!cabe) {
        const V2 = qv / 2, val = (x, z) => -(x - qx) * sa + (z - qz) * ca, sube = (x, z) => y0 + H + R * Math.max(0, 1 - Math.abs(val(x, z)) / V2), mitad = (l, g) => { const o = []; l.forEach((p, m) => { const n = l[(m + 1) % l.length], a = p[2] * g, b = n[2] * g; if (a >= 0) o.push(p); if (a * b < 0) { const t = a / (a - b); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t, 0]); } }); return o; };
        for (const t2 of tr) { const l = t2.map(m => [pl[m].x, pl[m].y, val(pl[m].x, pl[m].y)]); for (const g of [1, -1]) { const o = mitad(l, g); if (o.length > 2) cara(o.map(p => [p[0], sube(p[0], p[1]), p[1]]), ct, 3, o.map(p => (p[0] - qx) * ca + (p[1] - qz) * sa)); } }
        for (const a of an) for (let m = 0; m < a.length; m += 2) { const n = (m + 2) % a.length, p0 = [a[m], a[m + 1]], p1 = [a[n], a[n + 1]], v0 = val(...p0), v1 = val(...p1), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); if (L < .05) continue; const l = [p0]; if (v0 * v1 < 0) { const t = v0 / (v0 - v1); l.push([p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t]); } l.push(p1); const nx = (p1[1] - p0[1]) / L, nz = -(p1[0] - p0[0]) / L; for (let w = 1; w < l.length; w++) { const [a0, a1] = l[w - 1], [b0, b1] = l[w], j0 = [[a0, y0 + H, a1], [a0, sube(a0, a1), a1], [b0, y0 + H, b1], [b0, sube(b0, b1), b1]].map(p => pon(...p, nx, 0, nz, cp, -1, H + .3, 0)); s.I.push(j0[0], j0[1], j0[2], j0[2], j0[1], j0[3]); } }
        ed.cumbre = R; return;
      }
      const rU = U2 - hip; for (const g of [1, -1]) {
        cara([P(-U2, y1, V * g), P(U2, y1, V * g), P(rU, y1 + R, 0), P(-rU, y1 + R, 0)], ct, 3, [-U2, U2, rU, -rU]);
        const ex = [P(U2 * g, y1, -V), P(U2 * g, y1, V), P(rU * g, y1 + R, 0)];
        if (hip) cara(ex, ct, 3, [-V, V, 0]); else { cara(ex, cp, 0, [-1, -1, -1]); cara([ex[2], ex[1], ex[0]], cp, 0, [-1, -1, -1]); }
      } ed.cumbre = R;
    } else if (H > 8 && t < 5 && (b[2] - b[0]) * (b[3] - b[1]) > 160 && dentro(an[0], cx, cz)) {  // casetas y tanques
      const cg = new THREE.Color('#a5a49f'); for (const [dx, dz, w, h] of [[0, 0, 2.4, 2.6], [3.2, 1, 1, 1.5]]) { if (!dentro(an[0], cx + dx + w, cz + dz + w) || !dentro(an[0], cx + dx - w, cz + dz - w)) continue; const p = [[-w, -w], [w, -w], [w, w], [-w, w]], y = y0 + H; for (let k = 0; k < 4; k++) { const a = p[k], c = p[(k + 1) % 4], nx = (c[1] - a[1]) / (2 * w), nz = -(c[0] - a[0]) / (2 * w); const j = [[a, 0], [a, h], [c, 0], [c, h]].map(([g, v]) => pon(cx + dx + g[0], y + v, cz + dz + g[1], nx, 0, nz, cg, -1, v, 0)); s.I.push(j[0], j[1], j[2], j[2], j[1], j[3]); } const j = p.map(g => pon(cx + dx + g[0], y + h, cz + dz + g[1], 0, 1, 0, cg, 0, 0, 2)); s.I.push(j[0], j[2], j[1], j[0], j[3], j[2]); }
    }
  });
  for (const s of sec.values()) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(s.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(s.n.map(v => Math.round(v * 127))), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(s.c.map(v => lim(Math.round(v * 255), 0, 255))), 3, true)); g.setAttribute('aU', new THREE.Float32BufferAttribute(s.u, 2)); g.setAttribute('aI', new THREE.Float32BufferAttribute(s.i, 4)); g.setIndex(s.I);
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; escena.add(m);
  }
  M.edificios = null;
}
export function edificioEn(x, z) { for (const w of muros.busca(x, z)) { const e = w.e; if (x > e.b[0] && x < e.b[2] && z > e.b[1] && z < e.b[3] && dentro(e.an[0], x, z) && !e.an.slice(1).some(h => dentro(h, x, z))) return e; } return null; }
// Empuja un círculo fuera de los muros. Devuelve la normal del último choque o null.
export function choca(p, r) {
  let g = null; for (let k = 0; k < 2; k++) for (const w of muros.busca(p.x, p.z)) {
    const t = lim(((p.x - w.ax) * (w.bx - w.ax) + (p.z - w.az) * (w.bz - w.az)) / (w.L * w.L), 0, 1), dx = p.x - w.ax - (w.bx - w.ax) * t, dz = p.z - w.az - (w.bz - w.az) * t, s = dx * w.nx + dz * w.nz, d = Math.hypot(dx, dz);
    if (t > 0 && t < 1) { if (s < r && s > -1.2) { p.x += w.nx * (r - s); p.z += w.nz * (r - s); g = w; } }
    else if (d < r && d > 1e-4 && s >= 0) { p.x += dx / d * (r - d); p.z += dz / d * (r - d); g = w; }
  } return g;
}
// Rótulos: una textura por sector cercano, con los nombres reales de los comercios.
const FONDO = { restaurant: ['#b3261e', '#fff4d6'], bar: ['#1d2a44', '#ffd35c'], cafe: ['#4a2f1f', '#f6e7cf'], coffee_shop: ['#4a2f1f', '#f6e7cf'], hotel: ['#123b57', '#fff'], lodging: ['#123b57', '#fff'], fast_food_restaurant: ['#d8301f', '#ffe14d'], pharmacy_and_drug_store: ['#0e7a4b', '#fff'], bank_or_credit_union: ['#0b4a8f', '#fff'], hardware_home_and_garden_store: ['#e0791b', '#1b1b1b'], electronics_store: ['#1f1f24', '#6fe0ff'], food_and_beverage_store: ['#f2c230', '#a11717'] };
const OTROS = [['#f4f1e8', '#1d3f8a'], ['#fff', '#b3261e'], ['#2b2b2e', '#fff'], ['#7a1f4d', '#fff'], ['#0d6b72', '#fff'], ['#f2c230', '#1b1b1b']];
let porSec; const vivos = new Map();
export function actualizaRotulos(escena, x, z) {
  if (!porSec) { porSec = new Map(); M.rotulos.forEach((r, i) => { const k = Math.floor(r[0] / 1200) + ',' + Math.floor(r[1] / 1200); (porSec.get(k) || porSec.set(k, []).get(k)).push([...r, i]); }); }
  const ci = Math.floor(x / 120), cj = Math.floor(z / 120), q = new Set(); let hecho = false;
  for (let d = 0; d <= 2; d++) for (let i = -d; i <= d; i++) for (let j = -d; j <= d; j++) { const k = (ci + i) + ',' + (cj + j); q.add(k); if (!vivos.has(k) && !hecho && porSec.has(k)) { hecho = true; const m = rotula(porSec.get(k)); vivos.set(k, m); escena.add(m); } }
  for (const [k, m] of vivos) if (!q.has(k)) { const [a, b] = k.split(','); if (Math.abs(a - ci) > 3 || Math.abs(b - cj) > 3) { escena.remove(m); m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); vivos.delete(k); } }
}
function rotula(l) {
  const c = document.createElement('canvas'), n = l.length, fil = Math.ceil(n / 4), al = Math.min(64, 4096 / fil); c.width = 1024; c.height = THREE.MathUtils.ceilPowerOfTwo(fil * al); const x = c.getContext('2d'), P = [], N = [], T = [], I = [], C = [];
  l.forEach((r, i) => {
    const X = (i % 4) * 256, Y = Math.floor(i / 4) * al, [f, t] = FONDO[r[5]] || OTROS[r[6] % OTROS.length]; x.fillStyle = f; x.fillRect(X, Y, 256, al); x.fillStyle = t; x.textAlign = 'center'; x.textBaseline = 'middle';
    let s = al * .62; do { x.font = `700 ${s}px "Barlow Condensed","Arial Narrow",sans-serif`; s -= 2; } while (x.measureText(r[4]).width > 240 && s > 10); x.fillText(r[4], X + 128, Y + al * .53);
    const a = r[2] / 100, nx = Math.sin(a), nz = Math.cos(a), w = r[3] / 20, X0 = r[0] / 10, Z0 = r[1] / 10, y = altura(X0, Z0) + 2.68, h = .72, tx = nz, tz = -nx, k = P.length / 3;
    for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(X0 + tx * w * u + nx * .12, y + h * v, Z0 + tz * w * u + nz * .12); N.push(nx, 0, nz); C.push(1, 1, 1); T.push((X + (u + 1) * 128) / 1024, 1 - (Y + (1 - v) * al) / c.height); } I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; const m = new THREE.Mesh(g, material({ color: false, mapa: tx, side: THREE.DoubleSide, frag: 'brillo+=diffuseColor.rgb*uNoche*.75;altoLuz=.4;' })); m.receiveShadow = true; return m;
}
