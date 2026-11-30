import { DIAGRAMS } from '../data/diagrams.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const XLINK_NS = 'http://www.w3.org/1999/xlink';

const CHAR_WIDTH = 5.9;
const PADDING = 22;
const HEIGHT = 21;
const CORE_HEIGHT = 27;
const NOTCH = 7;

const create = (tag, attributes) => {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attributes)) {
    element.setAttribute(key, String(value));
  }
  return element;
};

const nodeWidth = (label) => Math.round(label.length * CHAR_WIDTH + PADDING);

/** Caja con la esquina cortada: mismo lenguaje que los botones del sitio. */
function nodeShape(node) {
  const width = nodeWidth(node.label);
  const height = node.kind === 'core' ? CORE_HEIGHT : HEIGHT;
  const x = node.x - width / 2;
  const y = node.y - height / 2;
  const d = [
    `M${x} ${y}`,
    `H${x + width - NOTCH}`,
    `L${x + width} ${y + NOTCH}`,
    `V${y + height}`,
    `H${x}`,
    'Z',
  ].join(' ');
  return create('path', { d, class: `dg-node dg-node--${node.kind}` });
}

/**
 * Dibuja la arquitectura de un proyecto: nodos, enlaces y pulsos de datos.
 * Es decorativo (aria-hidden), la información real vive en el texto.
 */
export function renderDiagram(host, key, { animatePulses }) {
  const diagram = DIAGRAMS[key];
  if (!diagram) return;

  const svg = create('svg', {
    viewBox: `0 0 ${diagram.w} ${diagram.h}`,
    preserveAspectRatio: 'xMidYMid meet',
    focusable: 'false',
    'aria-hidden': 'true',
  });

  const edgeLayer = create('g', {});
  const pulseLayer = create('g', {});
  const nodeLayer = create('g', {});

  diagram.edges.forEach(([fromIndex, toIndex], index) => {
    const from = diagram.nodes[fromIndex];
    const to = diagram.nodes[toIndex];
    const length = Math.round(Math.hypot(to.x - from.x, to.y - from.y));
    const id = `dg-${key}-${index}`;

    const path = create('path', {
      id,
      d: `M${from.x} ${from.y} L${to.x} ${to.y}`,
      class: 'dg-edge',
      style: `--dash:${length}; transition-delay:${index * 90}ms`,
    });
    edgeLayer.appendChild(path);

    if (!animatePulses) return;

    const pulse = create('circle', { r: 2.2, class: 'dg-pulse' });
    const motion = create('animateMotion', {
      dur: `${2.4 + index * 0.35}s`,
      begin: `${index * 0.4}s`,
      repeatCount: 'indefinite',
      rotate: 'auto',
    });
    const mpath = create('mpath', { href: `#${id}` });
    mpath.setAttributeNS(XLINK_NS, 'xlink:href', `#${id}`);
    motion.appendChild(mpath);
    pulse.appendChild(motion);
    pulseLayer.appendChild(pulse);
  });

  diagram.nodes.forEach((node, index) => {
    nodeLayer.appendChild(nodeShape(node));
    const label = create('text', {
      x: node.x,
      y: node.y + 3.5,
      'text-anchor': 'middle',
      class: `dg-label dg-label--${node.kind}`,
      style: `transition-delay:${180 + index * 70}ms`,
    });
    label.textContent = node.label;
    nodeLayer.appendChild(label);
  });

  svg.append(edgeLayer, pulseLayer, nodeLayer);
  host.appendChild(svg);
}

export function initDiagrams({ reducedMotion, tier }) {
  const animatePulses = !reducedMotion && tier !== 'low';
  document.querySelectorAll('[data-diagram]').forEach((host) => {
    renderDiagram(host, host.dataset.diagram, { animatePulses });
  });
}
