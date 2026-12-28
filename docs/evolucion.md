# Evolución del proyecto: auditoría, decisiones y fases

Fecha de la auditoría: 27 de diciembre de 2026. Equipo de prueba: portátil con Intel Arc, ventana de 1280 × 720 (lienzo 1600 × 900).

## Estado encontrado

| Tema | Hallazgo |
|---|---|
| Motor | three.js 0.186.1 desde CDN, sin compilación, módulos en `js/` |
| Coordenadas | Metros locales: x este, z sur, y arriba. Origen 9.9335, -84.0795. Una unidad = un metro |
| Fuentes | Overture Maps y OpenStreetMap; relieve Terrain Tiles en malla de 12,5 m |
| Edificios | 18 547 huellas reales; fachadas dibujadas en el sombreador según tipo |
| Personajes | Esqueleto procedural con rodillas y codos; malla de 1,79 m |
| Materiales | Lambert con color por vértice, sin texturas de imagen |
| Física | Propia: círculos contra muros y troncos, rejilla espacial; sin motor externo |
| Tránsito | Red vial real, carriles, semáforos y prioridades |

## Dimensiones

- **Calles.** Estaban angostas: error mediano -2,1 m y error absoluto medio 2,6 m en 1 305 tramos comparados con secciones municipales. `herramientas/3_anchos.py` calcula ahora el ancho con el espacio libre entre fachadas (datos abiertos): error mediano -0,3 m y absoluto medio 1,5 m. Los topes por clase se eligieron con esa misma comparación, así que no es una validación independiente. Los datos municipales no están en el repositorio.
- **Alturas.** 79 edificios corregidos a mano según fotos, 53 con altura propia en la fuente, 436 con regla por tipo y 17 959 calculados por pisos. En estos últimos los datos compactos no dicen si los pisos vienen de la fuente o son estimados; el README original habla de ~83 % estimados.
- **Peatones.** Estatura con distribución normal: hombres 1,69 m, mujeres 1,56 m de media (referencia general, por confirmar).
- **Vehículos.** Los ocho tipos caen dentro de los rangos de `js/escala.js`.

## Herramientas de medición

Agregar `?medir` a la dirección. F2 rendimiento, F3 referencias de escala, F4 medir entre dos clics, F6 origen de las alturas.
Desde la consola: `await sjo.medir.informe()`, `sjo.medir.revisa()`, `sjo.medir.hoja()`.
El tiempo por cuadro solo vale con la ventana visible: en segundo plano el navegador frena la animación.

## Perfiles gráficos

| | bajo | medio | alto |
|---|---|---|---|
| Uso | teléfono | computadora | computadora con GPU holgada |
| Sombras | 1024 | 2048 | 4096 |
| Materiales | Lambert | Lambert | PBR con entorno tomado del cielo del juego |
| Efectos | no | no | oclusión ambiental, resplandor, mojado por rugosidad |

Se cambia en la pausa (P) o con `?grafico=bajo`, `medio` o `alto`.

Cuadros por segundo con la ventana visible (bulevar / Paseo Colón, pantalla limitada a 60):

| Versión | FPS | Percentil 95 por cuadro |
|---|---|---|
| Original (54e2c25) | 55 / 60 | 26 / 22 ms |
| Medio | 60 / 60 | 20 / 20 ms |
| Alto | 46 / 46 | 26 / 25 ms |

Una pasada por versión. En otra ronda, con el equipo más lento, medio dio 42 / 38 y alto 32 / 32 con la resolución reducida a 67-82 %. En pruebas aisladas el mayor costo de alto apunta a los materiales PBR. Falta medir en un iPhone real; el modo celular solo se emuló.

## Herramientas y fuentes externas evaluadas (nada instalado)

Versión y licencia consultadas en npm y GitHub el 27 de diciembre de 2026.

| Herramienta | Licencia | Decisión |
|---|---|---|
| three-mesh-bvh 0.10.1 | MIT | Adoptar cuando haya interiores o colisión con mallas; hoy la rejilla propia basta |
| Rapier 0.21.0 | Apache-2.0 | Aplazar: 15 MB desempaquetado, y el vehículo actual ya tiene física propia |
| Recast Navigation 0.44.0 | MIT | Aplazar: los peatones siguen la red vial. Útil para plazas |
| glTF Transform 4.5.1 | MIT | Adoptar cuando entre el primer modelo GLB; se usa fuera del juego |
| Playwright MCP 0.0.88 | Apache-2.0 | Opcional para automatizar capturas; versión aún 0.x |
| Blender MCP | sin verificar | No instalar sin revisar: ejecuta código dentro de Blender |
| OSM2World | MIT | No integrar: genera mallas pesadas. Sirve como referencia de reglas |
| SNIT, datos municipales | por confirmar | Solo para comprobar. Confirmar condiciones antes de publicar derivados |
| QGIS | GPL | Revisión manual de capas; no entra al juego |

## Fases siguientes

1. **Procedencia de datos.** Volver a preparar los edificios guardando el origen de cada altura.
2. **Fachadas por reglas.** Zócalo, cuerpo y remate modulares por tipología josefina, con nivel de detalle por distancia.
3. **Rendimiento.** Nivel de detalle en árboles, autos y peatones. El Museo del Jade sigue sobre 1,8 millones de triángulos en teléfono.
4. **Materiales.** Relieve procedural (normal y parallax), calcomanías y reflejos nocturnos en charcos.
5. **Jugabilidad.** Cinemática inversa de pies en gradas, audio espacial, peatones en plazas.
6. **Atmósfera.** Niebla volumétrica solo en perfil alto, si el tiempo de cuadro lo permite.
