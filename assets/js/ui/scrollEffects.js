/**
 * Movimiento ligado al scroll fuera del hero: los conectores que enlazan las
 * secciones, el parallax de los diagramas y la entrada de las reglas de sección.
 */
export function initScrollEffects({ gsap, ScrollTrigger, reducedMotion }) {
  const connectors = document.querySelectorAll('[data-connector] .connector__line');

  if (reducedMotion || !gsap || !ScrollTrigger) {
    connectors.forEach((line) => {
      line.style.transform = 'scaleY(1)';
    });
    return () => {};
  }

  const context = gsap.context(() => {
    connectors.forEach((line) => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: line.closest('[data-connector]'),
            start: 'top 88%',
            end: 'bottom 62%',
            scrub: true,
          },
        },
      );
    });

    document.querySelectorAll('[data-project]').forEach((project) => {
      const visual = project.querySelector('.project__visual');
      if (!visual) return;
      gsap.fromTo(
        visual,
        { yPercent: 7 },
        {
          yPercent: -7,
          ease: 'none',
          scrollTrigger: { trigger: project, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
        },
      );
    });

    const watermark = document.querySelector('.project--featured .project__index');
    if (watermark) {
      gsap.fromTo(
        watermark,
        { yPercent: 18 },
        {
          yPercent: -18,
          ease: 'none',
          scrollTrigger: {
            trigger: watermark.closest('.project'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8,
          },
        },
      );
    }

    gsap.utils.toArray('.section__rule').forEach((rule) => {
      gsap.fromTo(
        rule,
        { scaleX: 0, transformOrigin: 'left center' },
        {
          scaleX: 1,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: rule, start: 'top 88%' },
        },
      );
    });
  });

  return () => context.revert();
}
