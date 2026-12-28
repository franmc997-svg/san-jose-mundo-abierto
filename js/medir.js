// Medición y depuración espacial. Se carga solo con ?medir en la dirección; el juego normal no la descarga.
// Teclas: F2 panel de rendimiento · F3 referencias de escala · F4 medir entre dos clics · F6 origen de los datos.
import * as THREE from 'three';
import { M, altura } from './base.js';
import { edificioEn, listaE } from './edificios.js';
import { HUMANO, VEHICULO, ALTURA_PISO, origenAltura } from './escala.js';

// Cámaras fijas para comparar antes y después: [nombre, x, z, rumbo en grados (0 = norte), altura de ojos, inclinación]
export const CAMARAS = [
  ['Mercado Central', -331, -94, 82], ['Avenida Central y reloj', 212, -42, 99], ['Balmoral', 414, -24, 98], ['Calle 9', 513, -14, 98],
  ['Paseo Colón', -1900, -244, 95], ['Avenida 2', 45, 41, 97], ['Barrio residencial', -1860, -129, 265], ['Plaza de la Cultura', 300, 0, 300],
];
const PI = Math.PI;

export function instala(sjo) {
  const { R, cam, esc, J, G } = sjo, info = R.info;
  // ---------- rendimiento
  const gl = R.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  const mediana = l => l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : null;
  const p95 = l => l.length ? [...l].sort((a, b) => a - b)[Math.min(l.length - 1, l.length * .95 | 0)] : null;
  const red = v => v === null ? null : +v.toFixed(2);
  function sitio(c) {                       // coloca al jugador y fija la cámara en el punto de vista pedido
    const [, x, z, rumbo, ojos = 1.65, inc = 0] = c, a = (rumbo - 90) * PI / 180;
    sjo.poneJugador(x, z, a); sjo.fija = { x, y: altura(x, z) + ojos, z, a, inc };
  }
  // Mide un punto de vista: triángulos, llamadas, tiempo de CPU y de GPU. n cuadros.
  async function mide(c, n = 40) {
    sitio(c); for (let i = 0; i < 14; i++) sjo.cuadro(performance.now()); // carga suelo y rótulos cercanos
    const cpu = [], gpu = [], pend = []; let tri = 0, lla = 0; info.autoReset = false;
    for (let i = 0; i < n; i++) {
      await new Promise(r => setTimeout(r)); info.reset(); let q = null;
      if (ext) { q = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); }
      const t = performance.now(); sjo.cuadro(t); cpu.push(performance.now() - t);
      if (q) { gl.endQuery(ext.TIME_ELAPSED_EXT); pend.push(q); } tri = info.render.triangles; lla = info.render.calls;
    }
    info.autoReset = true; gl.flush(); for (let k = 0; k < 40 && pend.length && !gl.getQueryParameter(pend.at(-1), gl.QUERY_RESULT_AVAILABLE); k++) await new Promise(r => setTimeout(r, 50)); const roto = ext && gl.getParameter(ext.GPU_DISJOINT_EXT);
    for (const q of pend) { if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE) && !roto) gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
    return { lugar: c[0], triangulos: tri, llamadas: lla, cpu_ms: red(mediana(cpu)), cpu_p95: red(p95(cpu)), gpu_ms: red(mediana(gpu)), gpu_p95: red(p95(gpu)) };
  }
  async function informe(lista = CAMARAS, n) {
    const hora = G.hora, r = []; for (const c of lista) { G.hora = hora; r.push(await mide(c, n)); } sjo.fija = null;
    return { perfil: sjo.perfil?.nombre || 'único', lienzo: [R.domElement.width, R.domElement.height], memoria_js_mb: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null, geometrias: info.memory.geometries, texturas: info.memory.textures, carga_ms: sjo.carga ? Math.round(sjo.carga) : null, puntos: r };
  }
  // Hoja de contacto con los puntos fijos, para comparar capturas. Se quita con hoja(null).
  function hoja(lista = CAMARAS, col = 2) {
    document.getElementById('hojaMedir')?.remove(); if (!lista) { sjo.fija = null; return; } const W = innerWidth, H = innerHeight, fil = Math.ceil(lista.length / col), w = W / col, h = H / fil, c = document.createElement('canvas'); c.id = 'hojaMedir'; c.width = W; c.height = H; c.style.cssText = 'position:fixed;inset:0;z-index:20'; const x = c.getContext('2d');
    lista.forEach((l, i) => { sitio(l); for (let k = 0; k < 14; k++) sjo.cuadro(performance.now()); const d = R.domElement, r = Math.min(d.width / w, d.height / h), sw = w * r, sh = h * r, X = i % col * w, Y = (i / col | 0) * h; x.drawImage(d, (d.width - sw) / 2, (d.height - sh) / 2, sw, sh, X, Y, w, h); x.font = '14px sans-serif'; x.fillStyle = '#ff0'; x.fillText(l[0], X + 6, Y + 16); }); document.body.append(c); sjo.fija = null; return gl.getError();
  }
  // ---------- comprobación de dimensiones y colisiones
  function revisa() {
    const f = []; const mal = (que, valor, min, max) => { if (!(valor >= min && valor <= max)) f.push({ que, valor: +valor.toFixed(2), min, max }); };
    const caja = new THREE.Box3().setFromObject(sjo.yo.g); mal('estatura del jugador', caja.max.y - caja.min.y, 1.6, 1.85);
    for (const [k, t] of Object.entries(sjo.V.TIPOS)) { const v = VEHICULO[k]; if (!v) { f.push({ que: 'sin referencia: ' + k }); continue; } for (const d of ['L', 'W', 'H']) mal(`${k} ${d}`, t[d], v[d][0], v[d][1]); }
    let angostas = 0; for (const s of M.calles) if (s.c < 7 && s.w < 4.9) angostas++;
    let postes = 0, total = 0; for (const l of M.postes || []) for (let i = 0; i < l.length; i += 3) { total++; if (enCalzada(l[i] / 10, l[i + 1] / 10)) postes++; }
    let arb = 0; for (const [x, z] of sjo.arboles || []) if (enCalzada(x, z)) arb++;
    const o = {}; for (const e of listaE) { const k = origenAltura(e); o[k] = (o[k] || 0) + 1; }
    return { fallas: f, calles_angostas: angostas, postes_en_calzada: `${postes} de ${total}`, arboles_en_calzada: `${arb} de ${(sjo.arboles || []).length}`, origen_alturas: o };
  }
  function enCalzada(x, z) { for (const s of M.rc.cerca(x, z, 12)) if (s.c < 7 && sjo.V.cercaTramo(s, x, z) < s.w / 2 - .05) return true; return false; }

  // ---------- panel
  const panel = document.createElement('pre'); panel.style.cssText = 'position:fixed;right:8px;top:90px;margin:0;padding:8px 10px;background:#111c;color:#eee;font:12px/1.4 monospace;z-index:9;pointer-events:none;border-radius:4px'; panel.hidden = true; document.body.append(panel);
  let t0 = performance.now(), nc = 0; setInterval(() => { if (panel.hidden) return; const t = performance.now(), c = info.render.frame, fps = (c - nc) / (t - t0) * 1000; t0 = t; nc = c; const e = edificioEn(J.x + Math.cos(J.a) * 6, J.z + Math.sin(J.a) * 6);
    panel.textContent = `${fps.toFixed(0)} cuadros de dibujo/s  escala ${G.esc.toFixed(2)}\n${(info.render.triangles / 1e6).toFixed(2)} M triángulos (última pasada)\nx ${J.x.toFixed(1)}  z ${J.z.toFixed(1)}  y ${J.y.toFixed(1)} m` + (e ? `\nedificio ${e.i} ${e.n || ''}\nalto ${e.H.toFixed(1)} m: ${origenAltura(e)}` : ''); }, 500);

  // ---------- referencias de escala: persona, puerta, piso, carril y auto junto al jugador
  let ref = null; function referencias() {
    if (ref) { esc.remove(ref); ref.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); ref = null; return; } ref = new THREE.Group();
    const caja = (n, a, h, f, x, c) => { const g = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(f, h, a)), new THREE.LineBasicMaterial({ color: c })); g.position.set(0, h / 2, x + a / 2); ref.add(g); const l = letra(`${n} ${a.toFixed(2)} × ${h.toFixed(2)} m`); l.position.set(0, h + .18, x + a / 2); ref.add(l); };
    caja('persona', .5, HUMANO.estatura, .3, -4, '#ffd400'); caja('puerta', .9, 2.1, .1, -2.6, '#38d6ff'); caja('piso', 2.6, ALTURA_PISO, .1, -1, '#7dff7a'); caja('carril', 3, .02, 6, 2.4, '#ff6ad5'); caja('auto', 1.76, 1.45, 4.4, 6.2, '#ff8a3c');
    ref.position.set(J.x + Math.cos(J.a) * 7, altura(J.x, J.z), J.z + Math.sin(J.a) * 7); ref.rotation.y = -J.a; esc.add(ref);
  }
  function letra(t) { const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d'); x.font = '600 34px Barlow,sans-serif'; x.textAlign = 'center'; x.lineWidth = 7; x.strokeText(t, 256, 44); x.fillStyle = '#fff'; x.fillText(t, 256, 44); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false })); s.scale.set(2.4, .3, 1); return s; }

  // ---------- medir entre dos clics sobre lo que se ve
  let midiendo = false, a = null, marcas = null; const rayo = new THREE.Raycaster();
  function toca(e) {
    if (!midiendo) return; e.stopImmediatePropagation(); e.preventDefault(); rayo.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), cam); rayo.far = 400;
    const h = rayo.intersectObjects(esc.children.filter(o => o.isMesh && o.visible && !o.isInstancedMesh && o !== marcas && o.material.depthWrite !== false), false)[0]; if (!h) return; if (!a) { a = h.point.clone(); return; }
    const d = medida(a, h.point); if (marcas) esc.remove(marcas); marcas = new THREE.Group(); marcas.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, h.point]), new THREE.LineBasicMaterial({ color: '#ff2a6d', depthTest: false }))); const l = letra(`${d.total.toFixed(2)} m  (planta ${d.planta.toFixed(2)}, alto ${d.alto.toFixed(2)})`); l.position.copy(a).lerp(h.point, .5); l.scale.multiplyScalar(Math.max(1, d.total / 8)); marcas.add(l); esc.add(marcas); a = null;
  }
  const medida = (p, q) => ({ total: Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z), planta: Math.hypot(p.x - q.x, p.z - q.z), alto: Math.abs(p.y - q.y) });
  addEventListener('mousedown', toca, true);

  // ---------- origen de los datos: contorno de cada edificio cercano según de dónde sale su altura
  const TONO = { 'altura en la fuente': '#29e07a', 'a mano, según fotos': '#38a8ff', 'pisos: fuente o estimado': '#ffc400', 'regla por tipo': '#ff5a36' }; let ori = null;
  function origen() {
    if (ori) { esc.remove(ori); ori.geometry.dispose(); ori = null; return; } const P = [], C = [], c = new THREE.Color();
    for (const e of listaE) { if (Math.hypot(e.cx - J.x, e.cz - J.z) > 260) continue; c.set(TONO[origenAltura(e)]); const p = e.an[0], y = e.y0 + e.H + .3; for (let k = 0; k < p.length; k += 2) { const n = (k + 2) % p.length; P.push(p[k], y, p[k + 1], p[n], y, p[n + 1]); C.push(c.r, c.g, c.b, c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); ori = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true })); esc.add(ori);
  }
  addEventListener('keydown', e => { const f = { F2: () => { panel.hidden = !panel.hidden; }, F3: referencias, F4: () => { midiendo = !midiendo; a = null; if (midiendo) document.exitPointerLock?.(); }, F6: origen }[e.code]; if (f) { e.preventDefault(); f(); } });
  return { CAMARAS, sitio, mide, informe, revisa, medida, hoja, referencias, origen };
}
