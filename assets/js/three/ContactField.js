import * as THREE from 'three';
import { SceneManager } from './SceneManager.js';
import { Particles } from './Particles.js';

/**
 * Cierre del relato: el núcleo del hero vuelve a formarse en el contacto.
 * Sólo partículas y líneas — es un eco, no una repetición de la escena completa.
 */
export function createContactField({ canvas, budget, section, gsap, ScrollTrigger }) {
  const scene = new SceneManager({
    canvas,
    budget,
    fov: 46,
    position: [0, 0, 8.5],
  });

  const particles = new Particles({
    count: Math.round(budget.particles * 0.45),
    innerRadius: 2.6,
    outerRadius: 9,
    pixelRatio: Math.min(window.devicePixelRatio || 1, budget.pixelRatio),
  });

  const shellGeometry = new THREE.IcosahedronGeometry(1.7, 1);
  const shellMaterial = new THREE.MeshBasicMaterial({
    color: 0xeeeee9,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const shell = new THREE.LineSegments(new THREE.WireframeGeometry(shellGeometry), shellMaterial);
  shellGeometry.dispose();

  scene.add(particles.group);
  scene.add(shell);

  const state = { progress: 0 };

  scene.addUpdater((delta, elapsed) => {
    const t = state.progress;
    particles.update({ elapsed, orbit: 0.25, spread: 0, opacity: 0.28 + t * 0.4 });
    // Las partículas caen hacia el centro y el núcleo se reconstruye.
    particles.group.scale.setScalar(1.55 - t * 0.55);
    particles.group.rotation.y += delta * 0.05;

    shell.rotation.y += delta * 0.12;
    shell.rotation.x = Math.sin(elapsed * 0.2) * 0.2;
    shell.scale.setScalar(0.55 + t * 0.55);
    shellMaterial.opacity = t * 0.3;
  });

  canvas.classList.add('is-ready');
  scene.start();

  let tween = null;
  if (gsap && ScrollTrigger) {
    tween = gsap.to(state, {
      progress: 1,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top bottom', end: 'center center', scrub: 0.8 },
    });
  } else {
    state.progress = 1;
  }

  return {
    dispose() {
      tween?.scrollTrigger?.kill();
      tween?.kill();
      scene.dispose();
    },
  };
}
