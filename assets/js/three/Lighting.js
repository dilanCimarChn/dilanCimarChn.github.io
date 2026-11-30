import * as THREE from 'three';

/**
 * Iluminación del núcleo: verde como luz principal, azul como contraluz.
 * Devuelve un grupo para poder añadirlo y retirarlo de una sola vez.
 */
export function createLighting() {
  const group = new THREE.Group();

  const ambient = new THREE.AmbientLight(0x16232f, 1.1);

  const key = new THREE.PointLight(0x4fffb0, 20, 24, 2);
  key.position.set(2.8, 2.2, 3.4);

  const rim = new THREE.PointLight(0x4aa8ff, 16, 26, 2);
  rim.position.set(-3.4, -1.6, -2.6);

  const fill = new THREE.DirectionalLight(0xdfe9f5, 0.5);
  fill.position.set(0, 4, 1);

  group.add(ambient, key, rim, fill);
  group.userData.key = key;
  group.userData.rim = rim;

  return group;
}
