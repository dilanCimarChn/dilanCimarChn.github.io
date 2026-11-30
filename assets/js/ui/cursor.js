const HOVER_TARGETS = 'a, button, .tag, .project, .service, .core-fallback__list li';

/**
 * Cursor de dos piezas: el punto sigue al ratón al instante, el anillo lo
 * persigue con retardo. Sólo en punteros finos y con movimiento permitido.
 */
export function initCursor({ element, reducedMotion }) {
  if (!element || reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return () => {};
  }

  const dot = element.querySelector('.cursor__dot');
  const ring = element.querySelector('.cursor__ring');
  document.body.classList.add('has-cursor');

  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let ringX = pointerX;
  let ringY = pointerY;
  let frame = null;

  const onMove = (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    dot.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0)`;
  };

  const loop = () => {
    ringX += (pointerX - ringX) * 0.14;
    ringY += (pointerY - ringY) * 0.14;
    ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
    frame = requestAnimationFrame(loop);
  };

  const onOver = (event) => {
    element.classList.toggle('is-active', Boolean(event.target.closest(HOVER_TARGETS)));
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerover', onOver, { passive: true });
  frame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerover', onOver);
    document.body.classList.remove('has-cursor');
  };
}
