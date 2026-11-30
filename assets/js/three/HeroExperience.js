import * as THREE from 'three';
import { SceneManager } from './SceneManager.js';
import { createLighting } from './Lighting.js';
import { DigitalCore } from './DigitalCore.js';
import { TechNodes } from './TechNodes.js';
import { Connections } from './Connections.js';
import { Particles } from './Particles.js';
import { AnimationController } from './AnimationController.js';

/**
 * Monta el núcleo digital del hero: escena, componentes, etiquetas HTML y hover.
 * Devuelve un objeto con `dispose()` para liberarlo todo.
 */
export function createHeroExperience({
  canvas,
  labelsHost,
  pinElement,
  heroElements,
  phases,
  budget,
  tier,
  reducedMotion,
  gsap,
  ScrollTrigger,
}) {
  const scene = new SceneManager({
    canvas,
    budget,
    fov: 42,
    position: [0, 0.35, 6.6],
  });

  const controller = new AnimationController({ reducedMotion });

  const core = new DigitalCore({
    shardCount: tier === 'low' ? 9 : 14,
    detail: tier === 'low' ? 0 : 1,
  });
  const nodes = new TechNodes();
  const connections = new Connections({
    nodes: nodes.nodes,
    pulsesPerLink: budget.pulsesPerLink,
  });
  const particles = new Particles({
    count: budget.particles,
    pixelRatio: Math.min(window.devicePixelRatio || 1, budget.pixelRatio),
  });

  scene.add(createLighting());
  scene.add(core.group);
  scene.add(nodes.group);
  scene.add(connections.group);
  scene.add(particles.group);

  const labels = createLabels(labelsHost, nodes, tier);
  const hover = createHoverTracker({ canvas, scene, nodes, controller });

  scene.addUpdater((delta, elapsed) => {
    const params = controller.getParams(elapsed);
    hover.update();
    core.update(delta, params);
    nodes.update(delta, params);
    connections.update(params);
    particles.update(params);
    controller.updateCamera(scene.camera, delta || 0.016);
    labels.update(scene.camera, scene.width, scene.height);
  });

  canvas.classList.add('is-ready');

  if (reducedMotion) {
    controller.setProgress(0.16);
    scene.renderOnce();
  } else {
    controller.playIntro(gsap);
    scene.start();
    if (gsap && ScrollTrigger) {
      controller.attachScroll({ gsap, ScrollTrigger, pinElement, heroElements, phases });
    }
  }

  return {
    scene,
    controller,
    dispose() {
      hover.dispose();
      labels.dispose();
      controller.dispose();
      core.dispose();
      nodes.dispose();
      scene.dispose();
    },
  };
}

/** Etiquetas HTML proyectadas sobre los nodos: tipografía nítida y accesible de leer. */
function createLabels(host, nodes, tier) {
  if (!host || tier === 'low') {
    return { update() {}, dispose() {} };
  }

  const elements = nodes.nodes.map((node) => {
    const element = document.createElement('span');
    element.className = 'core-label';
    element.dataset.group = node.data.group;
    element.textContent = node.data.label;
    host.appendChild(element);
    return element;
  });

  let projected = [];
  const MARGIN = 26;

  return {
    update(camera, width, height) {
      if (!width || !height) return;
      projected = nodes.projectLabels(camera, width, height, projected);

      for (let i = 0; i < elements.length; i += 1) {
        const point = projected[i];
        const element = elements[i];

        // Se separan del centro para no taparse con el núcleo…
        const dx = point.x - width / 2;
        const dy = point.y - height / 2;
        const length = Math.hypot(dx, dy) || 1;
        const x = point.x + (dx / length) * 22;
        const y = point.y + (dy / length) * 22;

        // …y desaparecen si el nodo queda detrás de la cámara o fuera del lienzo.
        const outside = x < MARGIN || x > width - MARGIN || y < MARGIN || y > height - MARGIN;
        if (!point.visible || outside) {
          element.classList.remove('is-visible', 'is-active');
          continue;
        }

        element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
        element.classList.add('is-visible');
        element.classList.toggle('is-active', point.hover > 0.35 || point.focus > 0.6);
      }
    },
    dispose() {
      elements.forEach((element) => element.remove());
    },
  };
}

/**
 * Hover de los nodos + parallax de cámara.
 * El raycast se resuelve una vez por frame, no en cada evento de puntero.
 */
function createHoverTracker({ canvas, scene, nodes, controller }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const enabled = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  let inside = false;

  const onPointerMove = (event) => {
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    pointer.set(x * 2 - 1, -(y * 2 - 1));
    controller.setPointer(pointer.x, pointer.y);
    inside = true;
  };

  const onPointerLeave = () => {
    inside = false;
    nodes.setHovered(null);
    controller.setPointer(0, 0);
  };

  if (enabled) {
    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerleave', onPointerLeave, { passive: true });
  }

  return {
    update() {
      if (!inside) return;
      raycaster.setFromCamera(pointer, scene.camera);
      const hits = raycaster.intersectObjects(nodes.hitAreas, false);
      nodes.setHovered(hits.length ? hits[0].object.userData.techId : null);
    },
    dispose() {
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    },
  };
}
