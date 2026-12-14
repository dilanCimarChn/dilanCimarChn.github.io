/**
 * Coreografía de scroll de toda la página (GSAP ScrollTrigger + SplitText + Lenis).
 * El hero tiene su propia escena 3D; aquí vive todo lo demás:
 *
 *  - HUD fijo: sección actual y porcentaje recorrido.
 *  - Párrafos que se "encienden" palabra a palabra con el scroll.
 *  - Losas blancas que se abren desde un marco recortado.
 *  - Línea de tiempo que se dibuja y activa cada puesto al pasar.
 *  - Proyectos que se revelan con una máscara y escalan.
 *  - El stack como respuesta JSON que llega con el scroll.
 *  - Servicios apilados como tarjetas (escritorio).
 *  - Cierre de contacto que crece hacia ti.
 */

const DESKTOP = '(min-width: 1025px)';

export function initScrollStory({ gsap, ScrollTrigger, lenis, reducedMotion }) {
  const disposers = [];
  disposers.push(initHud({ lenis }));

  if (reducedMotion || !gsap || !ScrollTrigger) {
    return () => disposers.forEach((d) => d());
  }

  const SplitText = window.SplitText;
  if (SplitText) gsap.registerPlugin(SplitText);

  const mm = gsap.matchMedia();
  const ctx = gsap.context(() => {
    scrubParagraphs(gsap, SplitText);
    openSlabs(gsap);
    drawTimeline(gsap, ScrollTrigger);
    revealProjects(gsap);
    contactZoom(gsap);
    staggerBlocks(gsap, ScrollTrigger);
  });

  mm.add(DESKTOP, () => stackServices(gsap));
  receivePayload(gsap, ScrollTrigger, mm);

  disposers.push(() => {
    ctx.revert();
    mm.revert();
  });

  return () => disposers.forEach((d) => d());
}

/* ---------- Párrafos ---------- */

function scrubParagraphs(gsap, SplitText) {
  if (!SplitText) return;
  document.querySelectorAll('[data-scrub-text]').forEach((p) => {
    const split = SplitText.create(p, { type: 'words', wordsClass: 'sw' });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.08,
        scrollTrigger: { trigger: p, start: 'top 82%', end: 'bottom 50%', scrub: 0.6 },
      },
    );
  });
}

/* ---------- Losas blancas ---------- */

function openSlabs(gsap) {
  document.querySelectorAll('.section--light').forEach((slab) => {
    gsap.fromTo(
      slab,
      { clipPath: 'inset(7% 5% 0% 5% round 64px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 40px)',
        ease: 'none',
        scrollTrigger: { trigger: slab, start: 'top bottom', end: 'top 35%', scrub: true },
      },
    );
    const head = slab.querySelector('.section__title');
    if (head) {
      gsap.fromTo(
        head,
        { xPercent: -6 },
        { xPercent: 0, ease: 'none', scrollTrigger: { trigger: slab, start: 'top bottom', end: 'top 30%', scrub: true } },
      );
    }
  });
}

/* ---------- Línea de tiempo ---------- */

function drawTimeline(gsap, ScrollTrigger) {
  const timeline = document.querySelector('.timeline');
  const fill = timeline?.querySelector('.timeline__fill');
  if (!timeline || !fill) return;

  gsap.fromTo(
    fill,
    { scaleY: 0 },
    {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 65%', end: 'bottom 55%', scrub: 0.4 },
    },
  );

  timeline.querySelectorAll('.job').forEach((job) => {
    ScrollTrigger.create({
      trigger: job,
      start: 'top 62%',
      end: 'bottom 40%',
      toggleClass: { targets: job, className: 'is-active' },
    });
  });
}

/* ---------- Proyectos ---------- */

function revealProjects(gsap) {
  const featured = document.querySelector('.project--featured');
  if (featured) {
    gsap.fromTo(
      featured,
      { scale: 0.92, borderRadius: '64px' },
      {
        scale: 1,
        borderRadius: '30px',
        ease: 'none',
        scrollTrigger: { trigger: featured, start: 'top bottom', end: 'top 40%', scrub: true },
      },
    );
  }

  document.querySelectorAll('[data-project] .project__visual').forEach((visual) => {
    gsap.fromTo(
      visual,
      { clipPath: 'inset(16% 12% 16% 12% round 22px)' },
      {
        clipPath: 'inset(0% 0% 0% 0% round 22px)',
        ease: 'none',
        scrollTrigger: { trigger: visual, start: 'top 95%', end: 'top 45%', scrub: true },
      },
    );
    const svg = visual.querySelector('svg');
    if (svg) {
      gsap.fromTo(
        svg,
        { scale: 1.25 },
        { scale: 1, ease: 'none', scrollTrigger: { trigger: visual, start: 'top 95%', end: 'top 45%', scrub: true } },
      );
    }
  });

  // El número de cada fila se desliza al entrar
  document.querySelectorAll('.projects .project__index').forEach((index) => {
    gsap.fromTo(
      index,
      { yPercent: 120, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: index, start: 'top 85%' },
      },
    );
  });
}

/* ---------- Bloques del stack y credenciales ---------- */

function staggerBlocks(gsap, ScrollTrigger) {
  const groups = [
    { items: '.stack__grid .cluster', from: { y: 70, rotateX: -14, opacity: 0, transformPerspective: 900 } },
    { items: '.creds .cred', from: { y: 50, opacity: 0 } },
  ];
  groups.forEach(({ items, from }) => {
    const els = gsap.utils.toArray(items);
    if (!els.length) return;
    gsap.set(els, from);
    ScrollTrigger.batch(els, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { y: 0, rotateX: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.09 }),
    });
  });
}

/* ---------- Servicios apilados ---------- */

function stackServices(gsap) {
  const cards = gsap.utils.toArray('.services .service');
  if (cards.length < 2) return undefined;
  document.querySelector('.services')?.classList.add('is-stacked');

  cards.forEach((card, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(card, {
      scale: 0.9 + i * 0.02,
      filter: 'brightness(0.72)',
      ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 22%', scrub: true },
    });
  });

  return () => document.querySelector('.services')?.classList.remove('is-stacked');
}

/* ---------- Contacto ---------- */

function contactZoom(gsap) {
  const contact = document.querySelector('.contact');
  if (!contact) return;
  const title = contact.querySelector('.contact__title');
  const watermark = contact.querySelector('.contact__watermark');

  if (title) {
    gsap.fromTo(
      title,
      { scale: 0.55, opacity: 0.2 },
      {
        scale: 1,
        opacity: 1,
        ease: 'none',
        scrollTrigger: { trigger: contact, start: 'top 85%', end: 'top 15%', scrub: true },
      },
    );
  }
  if (watermark) {
    gsap.fromTo(
      watermark,
      { xPercent: -42 },
      { xPercent: -58, ease: 'none', scrollTrigger: { trigger: contact, start: 'top bottom', end: 'bottom top', scrub: true } },
    );
  }
}

/* ---------- El stack como respuesta de una API ---------- */

function receivePayload(gsap, ScrollTrigger, mm) {
  const section = document.querySelector('.payload');
  if (!section) return;
  const lines = Array.from(section.querySelectorAll('.client__code .ln'));
  const status = section.querySelector('[data-status]');
  const time = section.querySelector('[data-time]');
  const LATENCY = 142;
  let lastK = -1;

  section.classList.add('is-armed');

  const update = (p) => {
    const k = Math.round(p * lines.length);
    if (k !== lastK) {
      lines.forEach((line, i) => {
        line.classList.toggle('is-on', i < k);
        line.classList.toggle('is-cursor', i === k - 1 && k < lines.length);
      });
      lastK = k;
    }
    time.textContent = `${Math.round(p * LATENCY)} ms`;
    const done = p >= 0.995;
    status.textContent = done ? '200 OK' : p > 0.01 ? 'pending' : '—';
    section.classList.toggle('is-loading', p > 0.01 && !done);
    section.classList.toggle('is-done', done);
  };
  update(0);

  // Escritorio: la sección se fija y la respuesta llega mientras haces scroll
  mm.add('(min-width: 1025px)', () => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=140%',
      pin: true,
      refreshPriority: -1,
      onUpdate: (self) => update(self.progress),
    });
  });
  // Móvil y tablet: sin fijar, llega mientras el bloque cruza la pantalla
  mm.add('(max-width: 1024px)', () => {
    ScrollTrigger.create({
      trigger: section.querySelector('.client'),
      start: 'top 80%',
      end: 'bottom 45%',
      onUpdate: (self) => update(self.progress),
    });
  });
}

/* ---------- HUD ---------- */

function initHud({ lenis }) {
  const hud = document.getElementById('hud');
  if (!hud) return () => {};
  const label = hud.querySelector('.hud__section');
  const pct = hud.querySelector('.hud__pct');
  const fill = hud.querySelector('.hud__fill');
  const sections = Array.from(document.querySelectorAll('[data-hud]'));
  let ticking = false;
  let last = '';

  const update = () => {
    ticking = false;
    const total = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
    pct.textContent = `${String(Math.round(ratio * 100)).padStart(3, '0')}%`;
    fill.style.transform = `scaleY(${ratio})`;

    let current = sections[0];
    sections.forEach((s) => {
      if (s.getBoundingClientRect().top <= window.innerHeight * 0.5) current = s;
    });
    const name = current?.dataset.hud ?? '';
    if (name !== last) {
      last = name;
      label.textContent = name;
      hud.classList.remove('is-swap');
      void hud.offsetWidth;
      hud.classList.add('is-swap');
    }
    hud.classList.toggle('is-light', Boolean(current?.classList.contains('section--light')));
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  if (lenis) lenis.on('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  update();
  return () => window.removeEventListener('scroll', onScroll);
}
