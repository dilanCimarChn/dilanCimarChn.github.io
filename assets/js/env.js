/** Detección de capacidades del dispositivo. Se evalúa una sola vez. */

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

export const prefersReducedMotion = () => reducedMotionQuery.matches;
export const hasFinePointer = () => finePointerQuery.matches;

export function onReducedMotionChange(handler) {
  reducedMotionQuery.addEventListener('change', handler);
}

let webglCache = null;

/** Comprueba que exista un contexto WebGL utilizable (no sólo la API). */
export function supportsWebGL() {
  if (webglCache !== null) return webglCache;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    webglCache = Boolean(gl && gl.getExtension);
    if (gl && gl.getExtension('WEBGL_lose_context')) {
      gl.getExtension('WEBGL_lose_context').loseContext();
    }
  } catch {
    webglCache = false;
  }
  return webglCache;
}

/**
 * Nivel de detalle de la escena.
 *  high   → escritorio con GPU decente: experiencia completa
 *  medium → portátiles modestos y tablets
 *  low    → móviles / equipos con pocos núcleos: versión simplificada
 *  none   → sin WebGL o con movimiento reducido: fallback en HTML
 */
export function deviceTier() {
  if (!supportsWebGL()) return 'none';

  const cores = navigator.hardwareConcurrency || 4;
  const memory = navigator.deviceMemory || 4;
  const width = window.innerWidth;
  const coarse = !finePointerQuery.matches;

  if (coarse || width < 760) return 'low';
  if (cores <= 4 || memory <= 4 || width < 1180) return 'medium';
  return 'high';
}

/** Presupuestos por nivel: partículas, antialias y pulsos de datos. */
export const TIER_BUDGET = {
  high:   { particles: 1800, antialias: true,  pixelRatio: 2,   pulsesPerLink: 3, contactScene: true  },
  medium: { particles: 900,  antialias: false, pixelRatio: 1.6, pulsesPerLink: 2, contactScene: true  },
  low:    { particles: 340,  antialias: false, pixelRatio: 1.4, pulsesPerLink: 1, contactScene: false },
};

export const gsapReady = () =>
  typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
