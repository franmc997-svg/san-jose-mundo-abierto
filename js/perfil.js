// Perfiles gráficos. bajo = teléfono, medio = computadora común, alto = materiales PBR y efectos de pantalla.
// Se elige en la pausa o con ?grafico=bajo|medio|alto; queda guardado en el navegador.
const PERFILES = {
  bajo: { pixel: 1.5, sombra: 1024, textura: 1024, autos: 26, gente: 34, gotas: 1100, lejos: 800, plano: .36, suave: false, pbr: false, efectos: false },
  medio: { pixel: 2, sombra: 2048, textura: 2048, autos: 48, gente: 80, gotas: 2600, lejos: 1500, plano: .5, suave: true, pbr: false, efectos: false },
  alto: { pixel: 2, sombra: 4096, textura: 2048, autos: 48, gente: 80, gotas: 2600, lejos: 1500, plano: .5, suave: true, pbr: true, efectos: true },
};
export const NOMBRES = Object.keys(PERFILES);
const lee = () => { try { return localStorage.getItem('sjoGrafico'); } catch { return null; } };
const pedido = new URLSearchParams(location.search).get('grafico') || lee();
const nombre = NOMBRES.includes(pedido) ? pedido : matchMedia('(pointer:coarse)').matches ? 'bajo' : 'medio';
export const PERFIL = { nombre, ...PERFILES[nombre] };
// Cambiar de perfil recompila materiales y sombras: se guarda y se recarga la página en el mismo lugar.
export function cambia(n, x, z, a, hora) {
  try { localStorage.setItem('sjoGrafico', n); } catch {}
  const u = new URL(location.href); u.searchParams.set('grafico', n); u.searchParams.set('en', [x, z, a].map(v => v.toFixed(2)).join()); u.searchParams.set('hora', hora.toFixed(2)); location.href = u.href;
}
