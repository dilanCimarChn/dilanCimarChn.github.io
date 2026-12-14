/**
 * Movimiento global con librerías abiertas:
 *  - Lenis (darkroomengineering/lenis): scroll suave sincronizado con GSAP.
 *  - GSAP SplitText + ScrambleText: entrada del hero y títulos de sección.
 */

const SCRAMBLE_CHARS = '01{}<>/_=+*#';

export function initSmoothScroll({ gsap, ScrollTrigger, reducedMotion }) {
  const Lenis = window.Lenis;
  if (reducedMotion || !Lenis || !gsap || !ScrollTrigger) return { lenis: null, dispose: () => {} };

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
    anchors: { offset: -80 },
    smoothWheel: true,
  });

  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    dispose: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}

function fontsReady(timeout = 1500) {
  if (!document.fonts?.ready) return Promise.resolve();
  return Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, timeout))]);
}

export async function initHeroIntro({ gsap, reducedMotion }) {
  const title = document.querySelector('.hero__title');
  if (!title) return () => {};

  const SplitText = window.SplitText;
  const canAnimate = gsap && SplitText && !reducedMotion;
  if (!canAnimate) {
    title.classList.add('is-in');
    return () => {};
  }

  gsap.registerPlugin(SplitText);
  if (window.ScrambleTextPlugin) gsap.registerPlugin(window.ScrambleTextPlugin);

  await fontsReady();

  const lines = title.querySelectorAll('.hero__title-a, .hero__title-b');
  const splits = Array.from(lines, (line) =>
    SplitText.create(line, { type: 'chars', mask: 'chars', charsClass: 'char', maskClass: 'split-mask' }),
  );
  const handle = title.querySelector('.hero__title-c');
  const handleText = handle?.textContent ?? '';

  title.classList.add('is-in');

  const tl = gsap.timeline({ delay: 0.15 });
  splits.forEach((split, i) => {
    tl.from(
      split.chars,
      { yPercent: 115, rotate: 8, duration: 1.1, ease: 'expo.out', stagger: 0.045 },
      i * 0.18,
    );
  });

  if (handle) {
    tl.from(handle, { autoAlpha: 0, y: 12, duration: 0.6, ease: 'power3.out' }, 0.55);
    if (window.ScrambleTextPlugin) {
      tl.to(
        handle,
        { duration: 1.3, scrambleText: { text: handleText, chars: SCRAMBLE_CHARS, speed: 0.6 } },
        0.6,
      );
    }
  }

  return () => {
    tl.kill();
    splits.forEach((s) => s.revert());
  };
}

/** Los títulos de sección se "decodifican" una vez al aparecer. */
export function initSectionScramble({ gsap, ScrollTrigger, reducedMotion }) {
  if (reducedMotion || !gsap || !ScrollTrigger || !window.ScrambleTextPlugin) return () => {};
  gsap.registerPlugin(window.ScrambleTextPlugin);

  const triggers = Array.from(document.querySelectorAll('.section__title, .contact__title'), (el) => {
    const text = el.textContent;
    return ScrollTrigger.create({
      trigger: el,
      start: 'top 85%',
      once: true,
      onEnter: () =>
        gsap.to(el, { duration: 1.1, scrambleText: { text, chars: SCRAMBLE_CHARS, revealDelay: 0.2, speed: 0.5 } }),
    });
  });

  return () => triggers.forEach((t) => t.kill());
}
