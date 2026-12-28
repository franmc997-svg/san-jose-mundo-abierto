// Perfil alto: luz ambiental tomada del cielo del juego, oclusión ambiental y resplandor de luces. Solo se descarga si hace falta.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export function creaEfectos(R, esc, cam, cielo) {
  // Escena a un lienzo HDR con suavizado; la oclusión reconstruye normales con la profundidad y no vuelve a dibujar la ciudad.
  const prof = new THREE.DepthTexture(4, 4, THREE.FloatType), rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: prof });
  const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType })); comp.setPixelRatio(1);
  const ao = new GTAOPass(esc, cam, 4, 4); ao.setGBuffer(prof); ao.updateGtaoMaterial({ radius: 1.3, distanceExponent: 1.4, thickness: 1, scale: 1.7, samples: 12, screenSpaceRadius: false }); ao.blendIntensity = .85;
  const res = new UnrealBloomPass(new THREE.Vector2(4, 4), .22, .45, 1.05);
  comp.addPass(new TexturePass(rt.texture)); comp.addPass(ao); comp.addPass(res); comp.addPass(new OutputPass());
  // Entorno: el cielo del juego, sin sol directo, convertido a mapa de reflejos. Se rehace cuando cambia la hora o el clima.
  const pm = new THREE.PMREMGenerator(R), solo = new THREE.Scene(), piso = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 8, 0, Math.PI * 2, Math.PI / 2 + .02, Math.PI / 2), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false })); solo.add(piso); let ent = null, hecho = null;
  function entorno(hora, lluvia, noche) {
    const k = [Math.round(hora * 6), Math.round(lluvia * 5)].join(); if (k === hecho) return; hecho = k;
    const padre = cielo.parent, p = cielo.position.clone(), tm = R.toneMapping; cielo.position.set(0, 0, 0); solo.add(cielo); piso.material.color.set('#7d7467').multiplyScalar(1 - .93 * noche); R.toneMapping = THREE.NoToneMapping;
    const n = pm.fromScene(solo, 0, 1, 60000); R.toneMapping = tm; padre.add(cielo); cielo.position.copy(p); ent?.dispose(); ent = n; esc.environment = n.texture;
  }
  return {
    ao, res, entorno,
    tam() { const v = R.getDrawingBufferSize(new THREE.Vector2()); rt.setSize(v.x, v.y); comp.setSize(v.x, v.y); ao.setSize(Math.ceil(v.x / 2), Math.ceil(v.y / 2)); },
    dibuja() { R.setRenderTarget(rt); R.render(esc, cam); R.setRenderTarget(null); comp.render(); },
  };
}
