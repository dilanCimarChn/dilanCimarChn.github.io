import { deviceTier, TIER_BUDGET, prefersReducedMotion, gsapReady } from './env.js';
import { initCursor } from './ui/cursor.js';
import { initNav } from './ui/nav.js';
import { initReveal } from './ui/reveal.js';
import { initDiagrams } from './ui/diagrams.js';
import { initScrollEffects } from './ui/scrollEffects.js';
import { initSmoothScroll, initHeroIntro, initSectionScramble } from './ui/motion.js';
import { initScrollStory } from './ui/scrollStory.js';

const reducedMotion = prefersReducedMotion();
const tier = deviceTier();
const budget = TIER_BUDGET[tier] ?? TIER_BUDGET.low;
const gsap = gsapReady() ? window.gsap : null;
const ScrollTrigger = gsap ? window.ScrollTrigger : null;

if (gsap) gsap.registerPlugin(ScrollTrigger);

const cleanups = [];

/* ---------- Movimiento global (Lenis + GSAP) ---------- */

const smooth = initSmoothScroll({ gsap, ScrollTrigger, reducedMotion });
cleanups.push(smooth.dispose);
initHeroIntro({ gsap, reducedMotion }).then((dispose) => cleanups.push(dispose));

/* ---------- Interfaz ---------- */

cleanups.push(
  initCursor({ element: document.getElementById('cursor'), reducedMotion }),
  initNav({
    nav: document.getElementById('nav'),
    toggle: document.getElementById('nav-toggle'),
    menu: document.getElementById('nav-menu'),
    progress: document.getElementById('nav-progress'),
    links: document.querySelectorAll('.nav__links a'),
    sections: document.querySelectorAll('main section[id]'),
  }),
  initReveal({ reducedMotion }),
  initScrollEffects({ gsap, ScrollTrigger, reducedMotion }),
  initSectionScramble({ gsap, ScrollTrigger, reducedMotion }),
  initScrollStory({ gsap, ScrollTrigger, lenis: smooth.lenis, reducedMotion }),
);

initDiagrams({ reducedMotion, tier });

/* ---------- Escena 3D ---------- */

const canvas = document.getElementById('core-canvas');
const fallback = document.getElementById('core-fallback');
// Con movimiento reducido sólo mantenemos el núcleo (como imagen fija) en equipos capaces.
const useWebGL = tier !== 'none' && (!reducedMotion || tier === 'high');

function showFallback() {
  canvas?.remove();
  document.getElementById('core-labels')?.remove();
  if (fallback) fallback.hidden = false;
}

async function mountHero() {
  try {
    const { createHeroExperience } = await import('./three/HeroExperience.js');
    const hero = createHeroExperience({
      canvas,
      labelsHost: document.getElementById('core-labels'),
      pinElement: document.getElementById('hero-pin'),
      heroElements: [
        document.querySelector('.hero__copy'),
        document.querySelector('.hero__scroll'),
      ].filter(Boolean),
      phases: Array.from(document.querySelectorAll('.phase')),
      budget,
      tier,
      reducedMotion,
      gsap,
      ScrollTrigger,
    });
    cleanups.push(() => hero.dispose());
  } catch (error) {
    console.warn('No se pudo iniciar la escena 3D, se usa el fallback.', error);
    showFallback();
  }
}

/** El cierre del contacto se carga sólo cuando la sección se acerca. */
function mountContactWhenNear() {
  const section = document.getElementById('contact');
  const contactCanvas = document.getElementById('contact-canvas');
  if (!section || !contactCanvas) return;

  const observer = new IntersectionObserver(
    async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const { createContactField } = await import('./three/ContactField.js');
        const field = createContactField({
          canvas: contactCanvas,
          budget,
          section,
          gsap,
          ScrollTrigger,
        });
        cleanups.push(() => field.dispose());
      } catch (error) {
        contactCanvas.remove();
        console.warn('No se pudo iniciar el campo de contacto.', error);
      }
    },
    { rootMargin: '400px' },
  );
  observer.observe(section);
  cleanups.push(() => observer.disconnect());
}

if (canvas && useWebGL) {
  const idle = window.requestIdleCallback ?? ((fn) => setTimeout(fn, 120));
  idle(() => {
    mountHero();
    if (budget.contactScene && !reducedMotion) mountContactWhenNear();
  });
} else {
  showFallback();
}

/* ---------- Limpieza ---------- */

window.addEventListener('pagehide', () => {
  cleanups.forEach((cleanup) => cleanup?.());
  cleanups.length = 0;
});
