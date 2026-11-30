/**
 * Reveals al entrar en viewport. Un único IntersectionObserver para todo:
 * bloques, párrafos palabra a palabra, diagramas y contadores.
 */

/** Envuelve cada palabra sin romper el marcado interno (<em>, enlaces…). */
function splitWords(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);

  for (const node of textNodes) {
    const text = node.nodeValue;
    if (!text.trim()) continue;

    const fragment = document.createDocumentFragment();
    // Conserva los espacios como nodos de texto: el interlineado no cambia.
    for (const chunk of text.split(/(\s+)/)) {
      if (!chunk) continue;
      if (!chunk.trim()) {
        fragment.appendChild(document.createTextNode(chunk));
        continue;
      }
      const outer = document.createElement('span');
      outer.className = 'w';
      const inner = document.createElement('span');
      inner.className = 'w__i';
      inner.textContent = chunk;
      outer.appendChild(inner);
      fragment.appendChild(outer);
    }
    node.parentNode.replaceChild(fragment, node);
  }
}

function applyStagger(element) {
  const words = element.querySelectorAll('.w__i');
  words.forEach((word, index) => {
    word.style.transitionDelay = `${Math.min(index * 22, 520)}ms`;
  });
}

function animateCount(element, reducedMotion) {
  const target = Number(element.dataset.count);
  if (!Number.isFinite(target)) return;
  if (reducedMotion) {
    element.textContent = String(target);
    return;
  }

  const duration = 900;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - (1 - t) ** 3;
    element.textContent = String(Math.round(target * eased));
    if (t < 1) requestAnimationFrame(step);
  };
  element.textContent = '0';
  requestAnimationFrame(step);
}

export function initReveal({ reducedMotion }) {
  const textBlocks = document.querySelectorAll('[data-reveal-text]');
  if (!reducedMotion) {
    textBlocks.forEach((block) => {
      splitWords(block);
      applyStagger(block);
    });
  }

  const targets = document.querySelectorAll('[data-reveal], [data-reveal-text], [data-project]');

  if (reducedMotion) {
    targets.forEach((target) => target.classList.add('is-visible'));
    document.querySelectorAll('[data-count]').forEach((el) => animateCount(el, true));
    return () => {};
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        entry.target.querySelectorAll?.('[data-count]').forEach((el) => animateCount(el, false));
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );

  targets.forEach((target) => observer.observe(target));
  return () => observer.disconnect();
}
