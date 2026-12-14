import * as THREE from 'three';
import { getGlowTexture } from './textures.js';

/** Enlaces adicionales entre nodos: la red que representa las integraciones. */
const MESH_LINKS = [
  ['python', 'api'],
  ['api', 'node'],
  ['node', 'sql'],
  ['js', 'api'],
  ['django', 'python'],
  ['django', 'sql'],
  ['react', 'flutter'],
  ['ai', 'api'],
  ['ai', 'sql'],
];

const CORE = new THREE.Vector3(0, 0, 0);

/**
 * Líneas del núcleo a cada tecnología y entre tecnologías relacionadas, con
 * pulsos de datos viajando por ellas: las APIs moviendo información.
 */
export class Connections {
  constructor({ nodes, pulsesPerLink = 2 }) {
    this.group = new THREE.Group();
    this.nodesById = new Map(nodes.map((node) => [node.data.id, node]));

    this.links = [
      ...nodes.map((node) => ({ from: null, to: node, color: new THREE.Color(node.data.color) })),
      ...MESH_LINKS.map(([fromId, toId]) => {
        const from = this.nodesById.get(fromId);
        const to = this.nodesById.get(toId);
        return {
          from,
          to,
          color: new THREE.Color(from.data.color).lerp(new THREE.Color(to.data.color), 0.5),
        };
      }),
    ];

    this._buildLines();
    this._buildPulses(pulsesPerLink);
  }

  _buildLines() {
    const vertexCount = this.links.length * 2;
    this.linePositions = new Float32Array(vertexCount * 3);
    this.lineColors = new Float32Array(vertexCount * 3);

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.linePositions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.lineColors, 3));

    this.lineMaterial = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    this.lines = new THREE.LineSegments(geometry, this.lineMaterial);
    this.lines.frustumCulled = false;
    this.group.add(this.lines);
  }

  _buildPulses(pulsesPerLink) {
    this.pulses = [];
    for (let linkIndex = 0; linkIndex < this.links.length; linkIndex += 1) {
      for (let i = 0; i < pulsesPerLink; i += 1) {
        this.pulses.push({
          link: this.links[linkIndex],
          offset: (i / pulsesPerLink + linkIndex * 0.137) % 1,
          speed: 0.16 + ((linkIndex + i) % 5) * 0.045,
        });
      }
    }

    this.pulsePositions = new Float32Array(this.pulses.length * 3);
    this.pulseColors = new Float32Array(this.pulses.length * 3);
    this.pulses.forEach((pulse, index) => {
      pulse.link.color.toArray(this.pulseColors, index * 3);
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.pulsePositions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(this.pulseColors, 3));

    this.pulseMaterial = new THREE.PointsMaterial({
      size: 0.13,
      map: getGlowTexture(),
      vertexColors: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(geometry, this.pulseMaterial);
    this.points.frustumCulled = false;
    this.group.add(this.points);
  }

  _endpoint(node) {
    return node ? node.holder.position : CORE;
  }

  /** @param {{connections:number, intro:number, elapsed:number}} params */
  update(params) {
    const alpha = params.connections * params.intro;
    this.lineMaterial.opacity = alpha * 0.55;
    this.pulseMaterial.opacity = alpha;

    if (alpha <= 0.001) return;

    for (let i = 0; i < this.links.length; i += 1) {
      const link = this.links[i];
      const a = this._endpoint(link.from);
      const b = this._endpoint(link.to);
      const base = i * 6;

      this.linePositions[base] = a.x;
      this.linePositions[base + 1] = a.y;
      this.linePositions[base + 2] = a.z;
      this.linePositions[base + 3] = b.x;
      this.linePositions[base + 4] = b.y;
      this.linePositions[base + 5] = b.z;

      // El brillo de cada línea sigue al foco de la fase y al hover del usuario.
      const activity = Math.max(
        link.from ? link.from.focus + link.from.hover : 0,
        link.to ? link.to.focus + link.to.hover : 0,
      );
      const gain = 0.32 + Math.min(activity, 2) * 0.55;

      for (let v = 0; v < 2; v += 1) {
        const offset = base + v * 3;
        this.lineColors[offset] = link.color.r * gain;
        this.lineColors[offset + 1] = link.color.g * gain;
        this.lineColors[offset + 2] = link.color.b * gain;
      }
    }
    this.lines.geometry.attributes.position.needsUpdate = true;
    this.lines.geometry.attributes.color.needsUpdate = true;

    for (let i = 0; i < this.pulses.length; i += 1) {
      const pulse = this.pulses[i];
      const a = this._endpoint(pulse.link.from);
      const b = this._endpoint(pulse.link.to);
      const t = (params.elapsed * pulse.speed + pulse.offset) % 1;
      const base = i * 3;
      this.pulsePositions[base] = a.x + (b.x - a.x) * t;
      this.pulsePositions[base + 1] = a.y + (b.y - a.y) * t;
      this.pulsePositions[base + 2] = a.z + (b.z - a.z) * t;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
  }
}
