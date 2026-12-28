// Terreno: malla con el relieve real y calles, parques y aceras pintadas por sector según la distancia.
import * as THREE from 'three';
import { PERFIL } from './perfil.js';
import { M, U, TAM, lim, azar, Rejilla, caja2, material, altura, enTramo, RUIDO } from './base.js';
import { CARRIL } from './escala.js';

const COL = { escuela: '#a39c8c', lote: '#97835f', parque: '#64803f', cementerio: '#7d9a5c', estadio: '#9d9b94', pasto: '#71894a', bosque: '#4b6135', jardin: '#5a7a3c', parqueo: '#6b6a68', plaza: '#b7ab98', pista: '#a5523c', cancha: '#5f8a42', agua: '#4f8f9c' };
const camino = (c, p, cerrar) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); if (cerrar) c.closePath(); };
let grano;
function patron() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256), r = azar(9);
  for (let i = 0; i < d.data.length; i += 4) { const v = r() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = r() * 22; }
  x.putImageData(d, 0, 0); return c;
}
// Pinta en ctx el rectángulo del mundo que empieza en (x0,z0) a e píxeles por metro.
export function pinta(ctx, x0, z0, lado, alto, e, calles, zonas, plano = false) {
  const c = ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = plano ? '#d9d3c6' : '#8f8a80'; c.fillRect(0, 0, lado * e, alto * e);
  c.setTransform(e, 0, 0, e, -x0 * e, -z0 * e); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const z of zonas) {
    if (z.k === 'rio' || z.k === 'quebrada') { if (!plano) { c.strokeStyle = '#4c6b34'; c.lineWidth = z.k === 'rio' ? 26 : 14; c.beginPath(); camino(c, z.p[0]); c.stroke(); } c.strokeStyle = plano ? '#7fb3c4' : '#6d7f6a'; c.lineWidth = z.k === 'rio' ? 8 : 3.5; c.beginPath(); camino(c, z.p[0]); c.stroke(); continue; }
    c.fillStyle = plano && z.k === 'parqueo' ? '#cbc5b8' : COL[z.k] || '#999'; c.beginPath(); for (const r of z.p) camino(c, r, true); c.fill('evenodd');
    if (!plano && e > 1.5 && z.k === 'cancha' && z.b[2] - z.b[0] > 30) { c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = .15; c.stroke(); }
    if (!plano && e > 3 && z.k === 'plaza') { c.save(); c.clip('evenodd'); c.strokeStyle = 'rgba(80,60,40,.22)'; c.lineWidth = .06; c.beginPath(); for (let x = Math.max(x0, z.b[0]) | 0; x < Math.min(x0 + lado, z.b[2]); x += 1.5) { c.moveTo(x, z.b[1]); c.lineTo(x, z.b[3]); } for (let y = Math.max(z0, z.b[1]) | 0; y < Math.min(z0 + alto, z.b[3]); y += 1.5) { c.moveTo(z.b[0], y); c.lineTo(z.b[2], y); } c.stroke(); c.restore(); }
  }
  const traza = (f, w, col, tapa) => { c.strokeStyle = col; if (tapa) c.lineCap = tapa; for (const s of calles) if (f(s)) { c.lineWidth = w(s); c.beginPath(); camino(c, s.p); c.stroke(); } c.lineCap = 'round'; };
  if (plano) {
    traza(s => s.c < 9 && s.c > 3, s => Math.max(s.w, 6), '#fffdf7'); traza(s => s.c < 4 , s => s.w + 4, '#f2b84b'); traza(s => s.c === 13, () => 3, '#8a7f78'); return;
  }
  traza(s => s.c < 7, s => s.w + 4.2, '#aca79c');                              // acera
  if (e > 1.5) traza(s => s.c < 7, s => s.w + .5, '#cfcabd');                 // cordón de caño
  traza(s => s.c === 8, s => s.w, '#a98f7c'); traza(s => s.c > 8 && s.c < 13, s => s.w, '#b5aa97');
  traza(s => s.c === 7, s => s.w, '#6a6966'); traza(s => s.c < 7, s => s.w, '#4a4b4d');
  if (e > 3) for (const s of calles) if (s.c === 8) {                          // adoquín del bulevar
    c.lineWidth = .08; c.strokeStyle = 'rgba(70,45,35,.35)'; const o = {}; c.beginPath();
    for (let d = 0; d < s.L; d += 1.2) { enTramo(s, d, o); const nx = -Math.sin(o.a) * s.w / 2, nz = Math.cos(o.a) * s.w / 2; c.moveTo(o.x - nx, o.z - nz); c.lineTo(o.x + nx, o.z + nz); } c.stroke();
  }
  for (const s of calles) if (s.c === 13) { c.lineCap = 'butt'; c.strokeStyle = '#6f6358'; c.lineWidth = 3; c.beginPath(); camino(c, s.p); c.stroke(); c.strokeStyle = '#4a3a2c'; c.lineWidth = 2.2; c.setLineDash([.28, .5]); c.beginPath(); camino(c, s.p); c.stroke(); c.setLineDash([]); if (e > 1.5) for (const l of [-.53, .53]) { c.strokeStyle = '#a9a7a2'; c.lineWidth = .1; c.beginPath(); lateral(c, s, l, 0, s.L); c.stroke(); } }
  if (e < 1.5) return;
  for (const f of M.pintas || []) f(c, x0, z0, lado);
  c.lineCap = 'butt';
  for (const s of calles) {                                                   // demarcación
    if (s.c > 4 || s.L < 14) continue; const m = Math.min(9, s.L * .25), ini = M.grado[s.a] > 2 ? m : 0, fin = M.grado[s.b] > 2 ? s.L - m : s.L;
    c.lineWidth = .13;
    if (!s.uno && s.w >= 4 * CARRIL) { c.strokeStyle = 'rgba(238,236,226,.85)'; c.setLineDash([3, 4.5]); for (const l of [-1, 1]) { c.beginPath(); lateral(c, s, l * s.w / 4, ini, fin); c.stroke(); } c.setLineDash([]); }
    if (!s.uno && s.w > 5.4) { c.strokeStyle = '#d9a928'; if (s.c < 4) for (const l of [-.12, .12]) { c.beginPath(); lateral(c, s, l, ini, fin); c.stroke(); } else { c.setLineDash([3, 4.5]); c.beginPath(); lateral(c, s, 0, ini, fin); c.stroke(); } }
    c.strokeStyle = 'rgba(238,236,226,.85)'; c.setLineDash([3, 4.5]);
    if (s.uno) { const n = Math.floor(s.w / CARRIL); for (let i = 1; i < n; i++) { c.beginPath(); lateral(c, s, -s.w / 2 + i * s.w / n, ini, fin); c.stroke(); } }
    c.setLineDash([]);
    c.strokeStyle = '#d6b02c'; c.lineWidth = .16;                              // cordón amarillo en esquinas
    for (const [n, a, b] of [[s.a, ini, Math.min(ini + 7, s.L)], [s.b, Math.max(fin - 7, 0), fin]]) if (M.grado[n] > 2) for (const l of [-1, 1]) { c.beginPath(); lateral(c, s, l * (s.w / 2 + .12), a, b); c.stroke(); }
    for (const [n, d] of [[s.a, 0], [s.b, s.L]]) if (M.grado[n] > 2 && s.L > 24 && (M.sem.has(n) || s.c < 4)) {   // paso peatonal
      const otra = M.sal[n].filter(q => q !== s && q.c < 7 && q.n !== s.n).reduce((a, q) => Math.max(a, q.w), 5), k = d ? s.L - otra / 2 - 2.4 : otra / 2 + 2.4, o = enTramo(s, k);
      c.save(); c.translate(o.x, o.z); c.rotate(o.a); c.fillStyle = 'rgba(240,238,228,.9)'; for (let y = -s.w / 2 + .3; y < s.w / 2 - .4; y += 1) c.fillRect(-1.4, y, 2.8, .5);
      if (!s.uno || d) c.fillRect(d ? -2.6 : 2.2, s.uno ? -s.w / 2 : d ? 0 : -s.w / 2, .4, s.uno ? s.w : s.w / 2); c.restore();
    }
    if (e > 3) { const r = azar(s.i); c.fillStyle = 'rgba(30,30,32,.5)'; for (let d = 8; d < s.L - 8; d += 14 + r() * 40) { const o = enTramo(s, d), l = (r() - .5) * s.w * .7; c.beginPath(); c.arc(o.x - Math.sin(o.a) * l, o.z + Math.cos(o.a) * l, .34, 0, 7); c.fill(); if (r() < .5) { c.globalAlpha = .35; c.fillRect(o.x + r() * 4, o.z + r() * 2, 1 + r() * 3, 1 + r() * 2); c.globalAlpha = 1; } } }
  }
  grano ||= patron(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = c.createPattern(grano, 'repeat'); c.fillRect(0, 0, lado * e, alto * e);
}
function lateral(c, s, l, d0, d1) { const o = {}; let p = true; const q = [d0, ...s.ac.filter(d => d > d0 + .2 && d < d1 - .2), d1]; for (const d of q) { enTramo(s, d, o); const x = o.x - Math.sin(o.a) * l, z = o.z + Math.cos(o.a) * l; p ? c.moveTo(x, z) : c.lineTo(x, z); p = false; } }

const sectores = [];
export function creaSuelo(escena, aniso) {
  const g = M.g; M.rc = new Rejilla(TAM / 2); M.rz = new Rejilla(TAM / 2);
  for (const s of M.calles) { const b = caja2(s.p), w = s.w / 2 + 3; M.rc.mete(s, b[0] - w, b[1] - w, b[2] + w, b[3] + w); }
  M.zonas = M.zonas.map((z, o) => { const p = z.slice(2).map(r => r.map(v => v / 10)), b = caja2(p[0]); return { k: z[0], n: z[1], p, b, o }; });
  for (const z of M.zonas) M.rz.mete(z, z.b[0] - 14, z.b[1] - 14, z.b[2] + 14, z.b[3] + 14);
  // mapa de luz del alumbrado
  const lc = document.createElement('canvas'); lc.width = 2048; lc.height = 1024; const l = lc.getContext('2d'), kx = 2048 / U.uCaja.value.z, kz = 1024 / U.uCaja.value.w;
  l.fillStyle = '#000'; l.fillRect(0, 0, 2048, 1024); l.globalCompositeOperation = 'lighter';
  const pt = document.createElement('canvas'); pt.width = pt.height = 32; const pc = pt.getContext('2d'), gr = pc.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(235,235,235,1)'); gr.addColorStop(.35, 'rgba(110,110,110,1)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); pc.fillStyle = gr; pc.fillRect(0, 0, 32, 32);
  for (const f of M.postes) for (let i = 0; i < f.length; i += 3) { const a = f[i + 2] / 100, x = f[i] / 10 + Math.sin(a) * 2, z = f[i + 1] / 10 - Math.cos(a) * 2; l.drawImage(pt, (x - g.x0 - 17) * kx, (z - g.z0 - 17) * kz, 34 * kx, 34 * kz); }
  M.faroles = []; for (const s of M.calles) if (s.c === 8) for (let d = 7, k = 0; d < s.L; d += 15, k++) { const o = enTramo(s, d), v = (k % 2 ? 1 : -1) * s.w * .3, x = o.x - Math.sin(o.a) * v, z = o.z + Math.cos(o.a) * v; M.faroles.push([x, z]); l.drawImage(pt, (x - g.x0 - 15) * kx, (z - g.z0 - 15) * kz, 30 * kx, 30 * kz); }
  const lt = new THREE.CanvasTexture(lc); lt.flipY = false; U.uLuz.value = lt; M.luz = (x, z, d) => l.drawImage(pt, (x - g.x0 - d / 2) * kx, (z - g.z0 - d / 2) * kz, d * kx, d * kz);
  const nx = Math.ceil((g.x1 - g.x0) / TAM), nz = Math.ceil((g.z1 - g.z0) / TAM), n = TAM / g.paso;
  for (let cj = 0; cj < nz; cj++) for (let ci = 0; ci < nx; ci++) {
    const x0 = g.x0 + ci * TAM, z0 = g.z0 + cj * TAM, P = [], N = [], UV = [], I = [], h = (i, j) => M.alt[lim(j, 0, g.nz - 1) * g.nx + lim(i, 0, g.nx - 1)];
    const ni = Math.min(n, g.nx - 1 - ci * n), nj = Math.min(n, g.nz - 1 - cj * n), v = new THREE.Vector3();
    for (let j = 0; j <= nj; j++) for (let i = 0; i <= ni; i++) {
      const a = ci * n + i, b = cj * n + j; P.push(x0 + i * g.paso, h(a, b), z0 + j * g.paso); UV.push(i / n, j / n);
      v.set(h(a - 1, b) - h(a + 1, b), 2 * g.paso, h(a, b - 1) - h(a, b + 1)).normalize(); N.push(v.x, v.y, v.z);
      if (i < ni && j < nj) { const k = j * (ni + 1) + i, q = k + ni + 1; I.push(k, q, k + 1, k + 1, q, q + 1); }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); geo.setIndex(I);
    const mat = material({ color: false, mapa: new THREE.Texture(), frag: `
// adoquín hexagonal: solo donde la avenida está pintada de pardo
if(abs(vW.z+62.8-.0965*vW.x)<16.&&vW.x>-340.&&vW.x<520.){float pa=diffuseColor.r-diffuseColor.b,dh=length(vW-cameraPosition),fh=smoothstep(.012,.03,pa)*smoothstep(.13,.09,pa)*smoothstep(42.,10.,dh);
if(fh>0.){vec2 p=vW.xz*3.5,rr=vec2(1.,1.7320508),hh=rr*.5,a=mod(p,rr)-hh,b=mod(p-hh,rr)-hh,g=dot(a,a)<dot(b,b)?a:b,q=abs(g);float bo=max(dot(q,vec2(.5,.8660254)),q.x);diffuseColor.rgb*=1.+fh*((az(floor((p-g)*2.+.5))-.5)*.3-.42*smoothstep(.41,.49,bo));}}
{float d=length(vW-cameraPosition);float f=smoothstep(90.,8.,d);float r=ru(vW.xz*9.)*.5+ru(vW.xz*31.)*.5;diffuseColor.rgb*=1.+(r-.5)*.30*f;
diffuseColor.rgb*=.93+.14*ru(vW.xz*.07);diffuseColor.rgb*=1.-uMojado*.42;
float verde=smoothstep(.0,.04,diffuseColor.g-diffuseColor.r);rug=mix(.95,mix(.6,.08,smoothstep(.48,.62,ru(vW.xz*.35)*.7+ru(vW.xz*1.7)*.3)),uMojado*(1.-verde));}`, final: PERFIL.pbr ? '' : `
{vec3 v=normalize(vW-cameraPosition);float ch=smoothstep(.48,.62,ru(vW.xz*.35)*.7+ru(vW.xz*1.7)*.3);float fr=pow(1.-clamp(-v.y,0.,1.),3.)*(1.-.85*smoothstep(.0,.04,diffuseColor.g-diffuseColor.r));outgoingLight+=uCielo*uMojado*fr*mix(.18,.62,ch);}` });
    const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; escena.add(m); sectores.push({ m, x0, z0, cx: x0 + TAM / 2, cz: z0 + TAM / 2, niv: 0, ci, cj, aniso });
  }
  for (const s of sectores) repinta(s, 256);
}
function repinta(s, px) {
  const c = document.createElement('canvas'); c.width = c.height = px; const ctx = c.getContext('2d'), m = TAM / 2, C = new Set(), Z = new Set();
  for (const a of [.25, .75]) for (const b of [.25, .75]) { M.rc.busca(s.x0 + TAM * a, s.z0 + TAM * b).forEach(q => C.add(q)); M.rz.busca(s.x0 + TAM * a, s.z0 + TAM * b).forEach(q => Z.add(q)); }
  // la rejilla no está alineada con los sectores: amplía la búsqueda
  M.rc.cerca(s.cx, s.cz, m).forEach(q => C.add(q)); M.rz.cerca(s.cx, s.cz, m).forEach(q => Z.add(q));
  pinta(ctx, s.x0, s.z0, TAM, TAM, px / TAM, [...C].sort((a, b) => b.c - a.c), [...Z].sort((a, b) => a.o - b.o));
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = s.aniso; s.m.material.map.dispose(); s.m.material.map = t; s.niv = px;
}
export function actualizaSuelo(x, z, max) {   // como mucho un sector por cuadro
  let mejor = null, md = 1e9;
  for (const s of sectores) {
    const d = Math.max(Math.abs(x - s.cx), Math.abs(z - s.cz)) - TAM / 2, q = d < 45 ? max : d < 330 ? max / 2 : 256;
    if (q > s.niv ? true : q < s.niv && (s.niv === max ? d > 90 : d > 420)) if (d < md) { md = d; mejor = [s, q]; }
  }
  if (mejor) repinta(...mejor);
}
export function creaHorizonte(escena) {
  const { radios, na } = M.horizonte[0], P = [], I = [], C = [];
  radios.forEach((r, j) => { for (let i = 0; i < na; i++) { const a = i / na * Math.PI * 2; P.push(r * Math.cos(a), M.horizonte[j + 1][i] - 2, r * Math.sin(a)); C.push(1, 1, 1); if (j < radios.length - 1) { const k = j * na + i, k2 = j * na + (i + 1) % na; I.push(k, k2, k + na, k2, k2 + na, k + na); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, material({ cabeza: 'uniform vec4 uNada;', frag: `
if(vW.x>uCaja.x&&vW.z>uCaja.y&&vW.x<uCaja.x+uCaja.z&&vW.z<uCaja.y+uCaja.w)discard;
{float al=vW.y,d=length(vW-cameraPosition);vec3 mo=mix(vec3(.13,.24,.09),vec3(.22,.34,.13),ru(vW.xz*.004));mo=mix(mo,vec3(.09,.16,.08),ru(vW.xz*.0013));
vec2 q=vW.xz/15.;float h=az(floor(q));vec3 te=h<.3?vec3(.42,.2,.15):h<.62?vec3(.5,.5,.49):h<.8?vec3(.62,.58,.5):vec3(.2,.32,.12);vec2 f=fract(q);te*=step(.12,f.x)*step(.12,f.y)*.6+.4;
te=mix(te,vec3(.33,.35,.25),smoothstep(1500.,7000.,d));float u=smoothstep(330.,60.,al)*smoothstep(-420.,-200.,al)*smoothstep(.25,.5,ru(vW.xz*.0011+7.)+.25);
diffuseColor.rgb=mix(mo,te,u);brillo+=vec3(1.,.72,.4)*step(.86,az(floor(vW.xz/38.)))*u*uNoche*.55;}` }));
  m.frustumCulled = false; escena.add(m);
}
export function creaCielo(escena) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(44000, 32, 20), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, uSol: { value: new THREE.Vector3(0, 1, 0) }, uAlto: { value: new THREE.Color() }, uBajo: { value: new THREE.Color() }, uNubes: { value: .45 } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 uSol,uAlto,uBajo;uniform float uNoche,uTiempo,uNubes;${RUIDO}
float fb(vec2 p){return ru(p)*.5+ru(p*2.1+3.)*.27+ru(p*4.3+9.)*.15+ru(p*9.1)*.08;}
void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(uBajo,uAlto,pow(h,.55));float s=max(dot(v,uSol),0.);
c+=vec3(1.,.72,.42)*pow(s,7.)*.28*(1.-uNoche)+vec3(1.,.95,.85)*smoothstep(.9994,.9997,s)*3.*(1.-uNoche);
vec2 p=v.xz/(h+.16)*1.5+uTiempo*.004;float n=smoothstep(1.-uNubes,1.25-uNubes*.75,fb(p)+.12);vec3 nb=mix(uBajo*1.05+.12,vec3(1.),.55*(1.-uNoche));nb*=1.-.38*smoothstep(.5,1.,fb(p*1.3+4.))*uNubes;nb=mix(nb,vec3(.05,.06,.09)+uBajo*.3,uNoche);
vec2 e=floor(v.xz/(h+.4)*260.);c+=step(.9975,az(e))*uNoche*.8*smoothstep(.05,.3,h);
c=mix(c,nb,n*smoothstep(.015,.2,v.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` }));
  m.frustumCulled = false; m.renderOrder = -1; escena.add(m); return m;
}
