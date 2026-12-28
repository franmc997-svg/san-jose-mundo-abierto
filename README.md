# San José, mundo abierto

Recreación 3D jugable del centro de San José, Costa Rica (5,4 × 2,6 km, de La Sabana a Escalante), en el navegador.

## Correr

    python3 -m http.server 8000

Abrir <http://localhost:8000>. Requiere WebGL 2 e internet (carga three.js 0.186.1 desde jsDelivr).

## Qué es real y qué es estimado

| Real (datos abiertos) | Estimado o generado |
|---|---|
| Huella y ubicación de ~18 500 edificios | Altura de ~83 % de los edificios (sin dato de pisos) |
| Trazado, nombre y sentido de las calles | Ancho de calle (espacio libre entre fachadas menos aceras) |
| Parques, plazas, canchas, ríos, parqueos | Fachadas, colores y techos |
| Relieve y montañas del horizonte | Postes y cables |
| Semáforos y ~1 900 árboles | Resto de árboles (~7 000) y especies |
| Nombres de ~1 650 comercios | Punto exacto del rótulo en la fachada |

Asamblea Legislativa, Plaza de la Democracia y Museo Nacional (`js/democracia.js`), y Teatro Nacional, Plaza de la Cultura, Gran Hotel Costa Rica y torres de la CCSS (`js/cultura.js`), y la Avenida Central entre el Mercado Central y el Museo del Jade (`js/avenida.js`), están modelados a mano a partir de fotos de referencia; ninguna foto se incluye en el proyecto. Catedral, Estadio Nacional, Templo de la Música, kiosco del Parque Central, Monumento Nacional e iglesias tienen detalle modelado a mano, aproximado.

## Estructura

- `js/base.js` datos, relieve, materiales · `js/suelo.js` terreno, calles, cielo · `js/edificios.js` edificios, choques, rótulos
- `js/hitos.js` lugares emblemáticos · `js/democracia.js` sector Asamblea y Plaza · `js/avenida.js` Avenida Central: piso, mobiliario y fachadas · `js/vida.js` árboles, tránsito, peatones · `js/juego.js` jugador, cámara, misiones, mapa
- `js/transito.js`: tránsito simulado (distancia, prioridades, semáforos, cambio de carril, choques). No usa datos de Waze ni de terceros.
- `js/gente.js`: personaje y peatones articulados, con conducta propia.
- `js/escala.js` dimensiones de referencia · `js/perfil.js` calidad gráfica · `js/efectos.js` efectos del perfil alto · `js/medir.js` medición (`?medir`)
- `docs/evolucion.md`: auditoría, mediciones y fases
- `herramientas/` descarga y preparación de datos (Python: pyarrow, shapely, numpy, scipy, pillow)

## Límites conocidos

Pasos elevados y puentes van a nivel del suelo. No hay interiores. El mapa termina en el borde del área descargada.

## Datos y licencias

© colaboradores de OpenStreetMap (ODbL), Overture Maps Foundation, Microsoft ML Buildings, Google Open Buildings. Relieve: Terrain Tiles (Mapzen / AWS Open Data).
