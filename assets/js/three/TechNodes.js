import * as THREE from 'three';
import { buildTechLayout } from '../data/tech.js';
import { getGlowTexture } from './textures.js';

/** Geometrías compartidas: una instancia por forma, no una por nodo. */
function createGeometryCache() {
  return {
    box:   new THREE.BoxGeometry(0.19, 0.19, 0.19),
    octa:  new THREE.OctahedronGeometry(0.15),
    tetra: new THREE.TetrahedronGeometry(0.17),
    cyl:   new THREE.CylinderGeometry(0.12, 0.12, 0.17, 6),
  };
}

/**
 * Los nodos de tecnología que orbitan el núcleo.
 * Cada uno interpola entre el layout orbital y el layout por capas según el scroll.
 */
export class TechNodes {
  constructor() {
    this.group = new THREE.Group();
    this.geometries = createGeometryCache();
    this.hoveredId = null;

    // Zona de impacto invisible: los nodos son pequeños, el hover no debe serlo.
    this.hitGeometry = new THREE.SphereGeometry(0.38, 8, 6);
    this.hitMaterial = new THREE.MeshBasicMaterial({ visible: false });

    this.nodes = buildTechLayout().map((data, index) => this._createNode(data, index));
    this.hitAreas = this.nodes.map((node) => node.hitArea);
  }

  _createNode(data, index) {
    const color = new THREE.Color(data.color);

    const material = new THREE.MeshStandardMaterial({
      color: 0x121413,
      emissive: color,
      emissiveIntensity: 0.4,
      metalness: 0.7,
      roughness: 0.3,
      flatShading: true,
    });

    const mesh = new THREE.Mesh(this.geometries[data.shape], material);
    mesh.userData.techId = data.id;

    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: getGlowTexture(),
        color,
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    glow.scale.setScalar(0.9);

    const hitArea = new THREE.Mesh(this.hitGeometry, this.hitMaterial);
    hitArea.userData.techId = data.id;

    const holder = new THREE.Group();
    holder.add(mesh, glow, hitArea);
    this.group.add(holder);

    return {
      data,
      holder,
      mesh,
      glow,
      hitArea,
      material,
      orbital: new THREE.Vector3(data.orbital.x, data.orbital.y, data.orbital.z),
      layered: new THREE.Vector3(data.layered.x, data.layered.y, data.layered.z),
      bob: index * 0.7,
      focus: 0,
      hover: 0,
    };
  }

  setHovered(id) {
    this.hoveredId = id;
  }

  /**
   * @param {number} delta
   * @param {{layout:number, focus:Record<string,number>, intro:number, elapsed:number}} params
   */
  update(delta, params) {
    for (const node of this.nodes) {
      const groupFocus = params.focus[node.data.group] ?? 0;
      const isHovered = this.hoveredId === node.data.id;

      node.focus += (groupFocus - node.focus) * Math.min(1, delta * 4);
      node.hover += ((isHovered ? 1 : 0) - node.hover) * Math.min(1, delta * 8);

      node.holder.position.lerpVectors(node.orbital, node.layered, params.layout);
      node.holder.position.multiplyScalar(params.intro);
      node.holder.position.y += Math.sin(params.elapsed * 0.6 + node.bob) * 0.06;

      const scale = (0.85 + node.focus * 0.45 + node.hover * 0.5) * params.intro;
      node.mesh.scale.setScalar(scale);
      node.mesh.rotation.y += delta * (0.4 + node.hover * 1.6);
      node.mesh.rotation.x += delta * 0.22;

      node.material.emissiveIntensity = 0.28 + node.focus * 0.75 + node.hover * 0.9;
      node.glow.scale.setScalar((0.75 + node.focus * 0.55 + node.hover * 0.75) * params.intro);
      node.glow.material.opacity = (0.16 + node.focus * 0.3 + node.hover * 0.4) * params.intro;
    }
  }

  /** Posiciones en pantalla (px) para las etiquetas HTML. */
  projectLabels(camera, width, height, target = []) {
    const vector = new THREE.Vector3();
    for (let i = 0; i < this.nodes.length; i += 1) {
      const node = this.nodes[i];
      node.holder.getWorldPosition(vector);
      const distance = camera.position.distanceTo(vector);
      vector.project(camera);
      target[i] = {
        id: node.data.id,
        label: node.data.label,
        group: node.data.group,
        x: (vector.x * 0.5 + 0.5) * width,
        y: (-vector.y * 0.5 + 0.5) * height,
        visible: vector.z < 1,
        depth: distance,
        focus: node.focus,
        hover: node.hover,
      };
    }
    return target;
  }

  dispose() {
    Object.values(this.geometries).forEach((geometry) => geometry.dispose());
    this.hitGeometry.dispose();
    this.hitMaterial.dispose();
  }
}
