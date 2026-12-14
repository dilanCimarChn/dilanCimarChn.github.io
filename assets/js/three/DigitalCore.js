import * as THREE from 'three';

const ACCENT = 0xeeeee9;
const SIGNAL = 0x1ed28a;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Núcleo digital: carcasa de alambre, sólido interno, fragmentos que se separan
 * al abrirse y anillos orbitales. Todo se controla desde `update(delta, params)`.
 */
export class DigitalCore {
  constructor({ shardCount = 14, detail = 1 } = {}) {
    this.group = new THREE.Group();
    this.shards = [];
    this.spin = 0;

    this._buildShell(detail);
    this._buildInner();
    this._buildShards(shardCount);
    this._buildRings();
  }

  _buildShell(detail) {
    const geometry = new THREE.IcosahedronGeometry(1.28, detail);
    this.shellMaterial = new THREE.MeshBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.shell = new THREE.LineSegments(new THREE.WireframeGeometry(geometry), this.shellMaterial);
    geometry.dispose();

    // Segunda carcasa desfasada: da sensación de mecanismo, no de esfera.
    this.shellOuterMaterial = new THREE.MeshBasicMaterial({
      color: SIGNAL,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const outerGeometry = new THREE.OctahedronGeometry(1.72, 0);
    this.shellOuter = new THREE.LineSegments(
      new THREE.WireframeGeometry(outerGeometry),
      this.shellOuterMaterial,
    );
    outerGeometry.dispose();
    this.shellOuter.rotation.set(0.5, 0.3, 0.2);

    this.group.add(this.shell, this.shellOuter);
  }

  _buildInner() {
    this.innerMaterial = new THREE.MeshStandardMaterial({
      color: 0x0b0c0c,
      emissive: 0x0a6b47,
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.22,
      flatShading: true,
    });
    this.inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 0), this.innerMaterial);
    this.group.add(this.inner);
  }

  _buildShards(count) {
    const geometries = [
      new THREE.BoxGeometry(0.17, 0.17, 0.17),
      new THREE.TetrahedronGeometry(0.15),
      new THREE.BoxGeometry(0.28, 0.06, 0.1),
    ];
    this.shardGeometries = geometries;

    this.shardMaterial = new THREE.MeshStandardMaterial({
      color: 0x121413,
      emissive: 0x1a1c1b,
      emissiveIntensity: 0.18,
      metalness: 0.85,
      roughness: 0.25,
      flatShading: true,
    });

    for (let i = 0; i < count; i += 1) {
      const y = 1 - (i / (count - 1)) * 2;
      const ring = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = GOLDEN_ANGLE * i;
      const direction = new THREE.Vector3(
        Math.cos(theta) * ring,
        y,
        Math.sin(theta) * ring,
      ).normalize();

      const mesh = new THREE.Mesh(geometries[i % geometries.length], this.shardMaterial);
      mesh.userData.direction = direction;
      mesh.userData.spinAxis = new THREE.Vector3(
        Math.sin(i * 1.7),
        Math.cos(i * 0.9),
        Math.sin(i * 2.3),
      ).normalize();
      mesh.userData.spinSpeed = 0.25 + (i % 5) * 0.08;
      mesh.position.copy(direction).multiplyScalar(0.95);
      mesh.lookAt(0, 0, 0);

      this.shards.push(mesh);
      this.group.add(mesh);
    }
  }

  _buildRings() {
    this.rings = [];
    this.ringMaterials = [];

    const configs = [
      { radius: 1.62, color: ACCENT, rotation: [Math.PI / 2, 0, 0], opacity: 0.3 },
      { radius: 1.94, color: SIGNAL, rotation: [Math.PI / 2.4, 0.6, 0], opacity: 0.2 },
      { radius: 2.22, color: ACCENT, rotation: [Math.PI / 1.7, -0.5, 0.3], opacity: 0.14 },
    ];

    for (const config of configs) {
      const material = new THREE.MeshBasicMaterial({
        color: config.color,
        transparent: true,
        opacity: config.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(config.radius, 0.006, 3, 128),
        material,
      );
      ring.rotation.set(...config.rotation);
      ring.userData.baseOpacity = config.opacity;
      ring.userData.drift = (Math.random() - 0.5) * 0.12 + 0.08;

      this.rings.push(ring);
      this.ringMaterials.push(material);
      this.group.add(ring);
    }
  }

  /**
   * @param {number} delta
   * @param {{spinSpeed:number, expansion:number, intro:number, pulse:number}} params
   */
  update(delta, params) {
    this.spin += delta * params.spinSpeed;

    this.group.rotation.y = this.spin;
    this.group.rotation.x = Math.sin(this.spin * 0.35) * 0.12;

    this.shell.rotation.y = -this.spin * 0.4;
    this.shellOuter.rotation.y += delta * 0.12;
    this.shellOuter.rotation.z -= delta * 0.05;

    const expansion = params.expansion;
    const scale = 1 + expansion * 0.12;
    this.inner.scale.setScalar(THREE.MathUtils.lerp(1, 0.62, expansion) * params.intro);
    this.inner.rotation.x += delta * 0.3;
    this.inner.rotation.z -= delta * 0.18;
    this.innerMaterial.emissiveIntensity = 0.3 + params.pulse * 0.5;

    this.shell.scale.setScalar(scale * params.intro);
    this.shellOuter.scale.setScalar((1 + expansion * 0.22) * params.intro);
    this.shellMaterial.opacity = (0.16 + params.pulse * 0.18) * params.intro;
    this.shellOuterMaterial.opacity = (0.07 + expansion * 0.12) * params.intro;

    for (let i = 0; i < this.shards.length; i += 1) {
      const shard = this.shards[i];
      const offset = 0.95 + expansion * (1.05 + (i % 4) * 0.16);
      shard.position.copy(shard.userData.direction).multiplyScalar(offset * params.intro);
      shard.rotateOnAxis(shard.userData.spinAxis, delta * shard.userData.spinSpeed);
      shard.scale.setScalar(params.intro);
    }
    this.shardMaterial.emissiveIntensity = 0.15 + params.pulse * 0.45;

    for (let i = 0; i < this.rings.length; i += 1) {
      const ring = this.rings[i];
      ring.rotation.z += delta * ring.userData.drift;
      ring.scale.setScalar((1 + expansion * 0.28) * params.intro);
      this.ringMaterials[i].opacity = ring.userData.baseOpacity * params.intro;
    }
  }

  dispose() {
    this.shardGeometries.forEach((geometry) => geometry.dispose());
  }
}
