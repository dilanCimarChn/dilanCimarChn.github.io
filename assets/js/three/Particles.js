import * as THREE from 'three';

const VERTEX_SHADER = /* glsl */ `
  attribute float aSpeed;
  attribute float aScale;
  attribute float aSeed;

  uniform float uTime;
  uniform float uSize;
  uniform float uSpread;
  uniform float uPixelRatio;

  varying float vSeed;
  varying float vFade;

  void main() {
    float angle = uTime * aSpeed;
    float c = cos(angle);
    float s = sin(angle);

    vec3 transformed = position * mix(1.0, 1.18, uSpread);
    transformed.xz = mat2(c, -s, s, c) * transformed.xz;
    transformed.y += sin(uTime * 0.35 + aSeed * 6.2831) * 0.12;

    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    float depth = max(0.001, -mvPosition.z);

    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = uSize * aScale * uPixelRatio / depth;

    vSeed = aSeed;
    // Se apagan las muy cercanas y las muy lejanas: profundidad sin niebla.
    vFade = smoothstep(1.5, 4.0, depth) * (1.0 - smoothstep(10.0, 17.0, depth));
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;

  varying float vSeed;
  varying float vFade;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.0, d) * uOpacity * vFade;
    gl_FragColor = vec4(mix(uColorA, uColorB, vSeed), alpha);
  }
`;

/**
 * Campo de partículas en una corteza esférica alrededor del núcleo.
 * El movimiento vive entero en el vertex shader: la CPU sólo mueve el reloj.
 */
export class Particles {
  constructor({ count = 900, innerRadius = 2.1, outerRadius = 6.4, pixelRatio = 1 }) {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const scales = new Float32Array(count);
    const seeds = new Float32Array(count);

    for (let i = 0; i < count; i += 1) {
      const radius = innerRadius + Math.random() * (outerRadius - innerRadius);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.62;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius;

      // Las más cercanas orbitan más rápido.
      speeds[i] = (0.02 + Math.random() * 0.08) * (outerRadius / radius);
      scales[i] = 0.4 + Math.random() * 1.1;
      seeds[i] = Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), outerRadius * 1.3);

    this.material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 17 },
        uSpread: { value: 0 },
        uOpacity: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uColorA: { value: new THREE.Color(0x4fffb0) },
        uColorB: { value: new THREE.Color(0x4aa8ff) },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geometry, this.material);
    this.group = this.points;
  }

  /** @param {{elapsed:number, orbit:number, spread:number, opacity:number}} params */
  update(params) {
    const uniforms = this.material.uniforms;
    uniforms.uTime.value = params.elapsed * (0.3 + params.orbit);
    uniforms.uSpread.value = params.spread;
    uniforms.uOpacity.value = params.opacity;
  }

  setPixelRatio(value) {
    this.material.uniforms.uPixelRatio.value = value;
  }
}
