import * as THREE from 'three';

const clamp01 = (value) => Math.min(1, Math.max(0, value));

/** Interpolación suave entre dos umbrales. */
function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Trapecio: sube, se mantiene y baja. Define el protagonismo de cada fase. */
function window4(x, a, b, c, d) {
  return smoothstep(a, b, x) * (1 - smoothstep(c, d, x));
}

/** Recorrido de cámara: cinco encuadres, uno por fase del scroll. */
const CAMERA_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0.15, 0.35, 6.6),
  new THREE.Vector3(1.55, 0.9, 6.4),
  new THREE.Vector3(2.35, -0.7, 6.0),
  new THREE.Vector3(-2.1, 1.55, 6.3),
  new THREE.Vector3(-0.2, 0.6, 8.4),
]);

const LOOK_PATH = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0, 0.1, 0),
  new THREE.Vector3(0, -0.35, 0),
  new THREE.Vector3(0, 0.5, 0),
  new THREE.Vector3(0, 0.2, 0),
]);

const INTRO_POSITION = new THREE.Vector3(1.1, -0.9, 11.5);

/**
 * Traduce el progreso de scroll a los parámetros de la escena y sincroniza
 * la coreografía del texto del hero. No conoce la escena: sólo produce datos.
 */
export class AnimationController {
  constructor({ reducedMotion = false } = {}) {
    this.reducedMotion = reducedMotion;
    this.progress = 0;
    this.intro = reducedMotion ? 1 : 0;
    this.pointer = { x: 0, y: 0 };
    this.smoothPointer = { x: 0, y: 0 };
    this.cleanups = [];

    this._position = new THREE.Vector3();
    this._look = new THREE.Vector3();
    this._target = new THREE.Vector3();
    this._params = {
      progress: 0,
      elapsed: 0,
      intro: this.intro,
      spinSpeed: 0.08,
      expansion: 0,
      layout: 0,
      connections: 0,
      pulse: 0,
      orbit: 0,
      spread: 0,
      opacity: 0,
      focus: { backend: 0, data: 0, frontend: 0, mobile: 0, ai: 0 },
    };
  }

  setProgress(value) {
    this.progress = clamp01(value);
  }

  setPointer(x, y) {
    this.pointer.x = x;
    this.pointer.y = y;
  }

  /** Entrada del hero: el núcleo llega desde lejos y se enciende. */
  playIntro(gsap) {
    if (this.reducedMotion || !gsap) {
      this.intro = 1;
      return;
    }
    const tween = gsap.to(this, {
      intro: 1,
      duration: 2.6,
      ease: 'power3.out',
      delay: 0.15,
    });
    this.cleanups.push(() => tween.kill());
  }

  /**
   * Conecta el scroll: fija el hero, mueve el progreso y cruza el copy con
   * las fases narrativas. Devuelve una función de limpieza.
   */
  attachScroll({ gsap, ScrollTrigger, pinElement, heroElements, phases }) {
    const media = gsap.matchMedia();

    const buildPhaseTimeline = (timeline) => {
      gsap.set(phases, { autoAlpha: 0, y: 34 });
      timeline.to(heroElements, { autoAlpha: 0, y: -70, duration: 0.12, ease: 'power2.in' }, 0.08);

      const slots = [
        [0.2, 0.42],
        [0.48, 0.68],
        [0.76, null],
      ];
      phases.forEach((phase, index) => {
        const [enter, exit] = slots[index] ?? slots[slots.length - 1];
        timeline.to(phase, { autoAlpha: 1, y: 0, duration: 0.08, ease: 'power2.out' }, enter);
        // La última fase no se desvanece: acompaña al hero mientras sale de pantalla.
        if (exit !== null) {
          timeline.to(phase, { autoAlpha: 0, y: -34, duration: 0.07, ease: 'power2.in' }, exit);
        }
      });
    };

    media.add('(min-width: 1025px)', () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: pinElement,
          start: 'top top',
          end: '+=320%',
          scrub: 0.65,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      timeline.to(this, { progress: 1, duration: 1, ease: 'none' }, 0);
      buildPhaseTimeline(timeline);

      return () => {
        gsap.set([...heroElements, ...phases], { clearProps: 'all' });
        this.progress = 0;
      };
    });

    // Sin pin en tablet/móvil: el núcleo reacciona al scroll pero no secuestra la página.
    media.add('(max-width: 1024px)', () => {
      const tween = gsap.to(this, {
        progress: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: pinElement,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      });
      return () => {
        tween.kill();
        this.progress = 0;
      };
    });

    this.cleanups.push(() => media.revert());
    ScrollTrigger.refresh();
  }

  /** Parámetros de la escena para el frame actual. */
  getParams(elapsed) {
    const p = this.progress;
    const params = this._params;
    const finale = smoothstep(0.82, 1, p);

    params.progress = p;
    params.elapsed = elapsed;
    params.intro = this.intro;

    // Fase 2: el núcleo arranca a rotar. Fase 4: gira más rápido al reorganizarse.
    params.spinSpeed = 0.06 + smoothstep(0, 0.28, p) * 0.28 + window4(p, 0.5, 0.62, 0.8, 0.95) * 0.22;

    // Fase 3: se abre. Fase 5: vuelve a cerrarse en una estructura coherente.
    params.expansion = smoothstep(0.22, 0.5, p) * (1 - finale * 0.8);

    // Fase 4-5: de órbita libre a capas (datos → backend → producto → IA).
    params.layout = smoothstep(0.5, 0.82, p);

    params.connections = smoothstep(0.04, 0.3, p) * 0.75 + 0.25;
    params.pulse = 0.5 + 0.5 * Math.sin(elapsed * 0.9);

    params.orbit = smoothstep(0, 0.3, p) * 0.85;
    params.spread = params.expansion;
    params.opacity = this.intro * (0.45 + smoothstep(0, 0.3, p) * 0.35);

    const backend = Math.max(window4(p, 0.22, 0.36, 0.54, 0.66), finale * 0.65);
    const product = Math.max(window4(p, 0.5, 0.62, 0.82, 0.94), finale * 0.65);

    params.focus.backend = 0.1 + backend * 0.9;
    params.focus.data = 0.1 + backend * 0.9;
    params.focus.frontend = 0.1 + product * 0.9;
    params.focus.mobile = 0.1 + product * 0.9;
    params.focus.ai = 0.1 + product * 0.9;

    return params;
  }

  /** Mueve la cámara por el recorrido + parallax amortiguado del puntero. */
  updateCamera(camera, delta) {
    const t = clamp01(this.progress);

    CAMERA_PATH.getPoint(t, this._position);
    LOOK_PATH.getPoint(t, this._look);

    if (this.intro < 1) {
      this._position.lerpVectors(INTRO_POSITION, this._position, this.intro);
    }

    const damping = Math.min(1, delta * 3);
    this.smoothPointer.x += (this.pointer.x - this.smoothPointer.x) * damping;
    this.smoothPointer.y += (this.pointer.y - this.smoothPointer.y) * damping;

    if (!this.reducedMotion) {
      this._position.x += this.smoothPointer.x * 0.55;
      this._position.y += this.smoothPointer.y * 0.35;
    }

    camera.position.lerp(this._position, this.intro < 1 ? 1 : Math.min(1, delta * 6));
    this._target.lerp(this._look, Math.min(1, delta * 4));
    camera.lookAt(this._target);
  }

  dispose() {
    this.cleanups.forEach((cleanup) => cleanup());
    this.cleanups.length = 0;
  }
}
