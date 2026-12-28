// Biblioteca de dimensiones, en metros. 1 unidad del mundo = 1 metro.
// Cada valor dice de dónde sale: 'norma/ficha' = medida típica conocida, 'criterio' = decisión del proyecto sin medir en sitio.
export const HUMANO = {
  estatura: 1.7,                 // referencia visual del panel de escala
  hombre: [1.69, .065],          // media y desviación aproximadas de adultos en Costa Rica (referencia general, sin verificar aquí)
  mujer: [1.56, .06],
  modelo: 1.79,                  // alto de la malla de gente.js sin escalar; lo comprueba medir.js
};
export const ALTURA_PISO = 3.15;       // criterio: piso a piso de vivienda y comercio (mismo valor en herramientas/2_preparar.py)
export const ALTURA_PISO_ALTO = 3.6;   // criterio: oficinas de vidrio y Asamblea
export const ALTURA_PISO_NOBLE = 4.6;  // criterio: teatro, iglesias, Correos
export const CARRIL = 3.1;             // criterio: ancho mínimo para contar otro carril
export const ACERA = 1.6;              // criterio: acera que se reserva a cada lado al calcular calzadas
// Rango admisible [mínimo, máximo] por tipo: largo, ancho y alto de vehículos comunes. Criterio, según fichas usuales.
export const VEHICULO = {
  sedan: { L: [4.2, 4.9], W: [1.68, 1.88], H: [1.4, 1.52] }, taxi: { L: [4.2, 4.9], W: [1.68, 1.88], H: [1.4, 1.52] }, hatch: { L: [3.5, 4.3], W: [1.6, 1.8], H: [1.42, 1.58] },
  suv: { L: [4.1, 5], W: [1.76, 1.98], H: [1.6, 1.9] }, pickup: { L: [5, 5.6], W: [1.78, 2.03], H: [1.7, 1.9] }, bus: { L: [9, 13], W: [2.4, 2.6], H: [2.9, 3.6] },
  camion: { L: [5.5, 9], W: [2.1, 2.6], H: [2.6, 4] }, moto: { L: [1.8, 2.2], W: [.6, .85], H: [1, 1.6] },
};
// De dónde sale la altura de un edificio. Los datos compactos no guardan el origen; se deduce del valor:
// - 'altura en la fuente': no coincide con ninguna fórmula, viene de Overture/OSM.
// - 'a mano, según fotos': el módulo de un sitio cambió la altura de los datos.
// - 'pisos: fuente o estimado': pisos × 3,15 m. No se puede saber cuál de los dos sin volver a preparar los datos.
// - 'regla por tipo': altura fija por tipo (iglesia, bodega, teatro…).
export const REGLA_TIPO = new Set([4, 5, 7, 8, 9, 10, 11, 12]);
const FORMULA = new Set(Array.from({ length: 32 }, (_, i) => Math.round(((i + 1) * ALTURA_PISO + (i + 1 < 3 ? .6 : 1.2)) * 10)));
export const origenAltura = e => e.mano ? 'a mano, según fotos' : REGLA_TIPO.has(e.t) ? 'regla por tipo' : FORMULA.has(Math.round(e.H * 10)) ? 'pisos: fuente o estimado' : 'altura en la fuente';
