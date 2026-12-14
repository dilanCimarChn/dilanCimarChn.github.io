/**
 * Cursor "retícula":
 *  - Estela esmeralda dibujada en canvas (cadena de puntos con muelle).
 *  - Cuatro esquinas que siguen al puntero y, sobre algo clicable, se fijan
 *    alrededor de su caja real, como un objetivo bloqueado.
 *  - Lectura en vivo: coordenadas en reposo, acción al fijarse (data-cursor).
 *  - Onda al hacer clic, botones magnéticos y luz sobre bloques [data-spot].
 * Sólo en punteros finos y con movimiento permitido.
 */

const LOCK_TARGETS = 'a, button, [data-cursor], .tag';
const MAGNETIC = '[data-magnetic]';
const TRAIL_POINTS = 26;
const EMERALD = '30, 210, 138';
const BONE = '238, 238, 233';

function labelFor(el) {
  if (el.dataset.cursor) return el.dataset.cursor;
  if (el.matches('a[target="_blank"]')) return 'abrir ↗';
  if (el.matches('a[href^="#"]')) return 'ir';
  if (el.matches('button')) return 'clic';
  if (el.matches('.tag')) return el.textContent.trim().toLowerCase();
  return 'abrir';
}

export function initCursor({ element, reducedMotion }) {
  if (!element || reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    return () => {};
  }

  const canvas = element.querySelector('.cursor__trail');
  const frameEl = element.querySelector('.cursor__frame');
  const dot = element.querySelector('.cursor__dot');
  const read = element.querySelector('.cursor__read');
  const ctx = canvas.getContext('2d');
  document.body.classList.add('has-cursor');

  let dpr = 1;
  const resize = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
  };
  resize();

  const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const trail = Array.from({ length: TRAIL_POINTS }, () => ({ x: pointer.x, y: pointer.y }));
  const box = { x: pointer.x - 14, y: pointer.y - 14, w: 28, h: 28 };
  let locked = null;
  let lastLabel = '';
  let frame = null;
  let magnet = null;

  const setLabel = (text) => {
    if (text !== lastLabel) {
      read.textContent = text;
      lastLabel = text;
    }
  };

  const onMove = (event) => {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    element.classList.remove('is-hidden');

    // Luz que sigue al puntero dentro de los bloques
    const spot = event.target.closest?.('[data-spot]');
    if (spot) {
      const r = spot.getBoundingClientRect();
      spot.style.setProperty('--mx', `${event.clientX - r.left}px`);
      spot.style.setProperty('--my', `${event.clientY - r.top}px`);
    }

    // Botones magnéticos: se inclinan hacia el puntero
    if (magnet) {
      const r = magnet.getBoundingClientRect();
      const dx = event.clientX - (r.left + r.width / 2);
      const dy = event.clientY - (r.top + r.height / 2);
      magnet.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
    }
  };

  const onOver = (event) => {
    const target = event.target.closest?.(LOCK_TARGETS) ?? null;
    locked = target;
    element.classList.toggle('is-locked', Boolean(target));

    const nextMagnet = event.target.closest?.(MAGNETIC) ?? null;
    if (nextMagnet !== magnet) {
      if (magnet) {
        magnet.style.transition = 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)';
        magnet.style.transform = '';
      }
      magnet = nextMagnet;
      if (magnet) {
        magnet.style.transition =
          'transform 0.15s linear, color 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease, background 0.3s ease';
      }
    }
  };

  const onDown = () => {
    element.classList.add('is-press');
    const ripple = document.createElement('span');
    ripple.className = 'cursor__ripple';
    ripple.style.setProperty('--at', `translate(${pointer.x}px, ${pointer.y}px)`);
    element.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
  };
  const onUp = () => element.classList.remove('is-press');
  const onLeave = () => element.classList.add('is-hidden');

  const drawTrail = () => {
    trail[0].x = pointer.x;
    trail[0].y = pointer.y;
    for (let i = 1; i < trail.length; i += 1) {
      trail[i].x += (trail[i - 1].x - trail[i].x) * 0.42;
      trail[i].y += (trail[i - 1].y - trail[i].y) * 0.42;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.shadowColor = `rgba(${EMERALD}, 0.55)`;
    ctx.shadowBlur = 14;

    for (let i = 1; i < trail.length; i += 1) {
      const t = 1 - i / trail.length;
      const a = trail[i - 1];
      const b = trail[i];
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) < 0.15) continue;
      ctx.strokeStyle = `rgba(${BONE}, ${t * 0.7})`;
      ctx.lineWidth = Math.max(0.3, t * 2.6);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
  };

  const loop = () => {
    drawTrail();

    // Caja destino: la del elemento fijado (+ aire) o una retícula pequeña
    let tx;
    let ty;
    let tw;
    let th;
    if (locked && locked.isConnected) {
      const r = locked.getBoundingClientRect();
      const pad = 6;
      tx = r.left - pad;
      ty = r.top - pad;
      tw = r.width + pad * 2;
      th = r.height + pad * 2;
      setLabel(labelFor(locked));
    } else {
      tx = pointer.x - 14;
      ty = pointer.y - 14;
      tw = 28;
      th = 28;
      setLabel(`x${String(Math.round(pointer.x)).padStart(4, '0')} y${String(Math.round(pointer.y)).padStart(4, '0')}`);
    }

    const k = locked ? 0.22 : 0.3;
    box.x += (tx - box.x) * k;
    box.y += (ty - box.y) * k;
    box.w += (tw - box.w) * k;
    box.h += (th - box.h) * k;

    frameEl.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
    frameEl.style.width = `${box.w}px`;
    frameEl.style.height = `${box.h}px`;
    dot.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;

    // La lectura cuelga de la esquina inferior derecha, sin salirse de pantalla
    const rx = Math.min(box.x + box.w + 6, window.innerWidth - read.offsetWidth - 8);
    const ry = Math.min(box.y + box.h + 6, window.innerHeight - read.offsetHeight - 8);
    read.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;

    frame = requestAnimationFrame(loop);
  };

  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerover', onOver, { passive: true });
  window.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', resize);
  frame = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerover', onOver);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('resize', resize);
    document.body.classList.remove('has-cursor');
  };
}
