/**
 * Tecnologías representadas alrededor del núcleo.
 * `group` decide el color y en qué fase del scroll el nodo toma protagonismo.
 */

export const GROUP_COLORS = {
  backend:  0xeeeee9,
  data:     0x8b918e,
  frontend: 0xc9cecb,
  mobile:   0x8b918e,
  ai:       0x1ed28a,
};

/** Capas de la reorganización (fase 4-5): datos abajo, IA arriba. */
const LAYERS = {
  data:     { y: -1.55, radius: 2.15 },
  backend:  { y: -0.55, radius: 2.95 },
  frontend: { y:  0.62, radius: 2.40 },
  mobile:   { y:  1.30, radius: 1.90 },
  ai:       { y:  2.00, radius: 1.25 },
};

export const TECH_NODES = [
  { id: 'python',  label: 'Python',  group: 'backend',  shape: 'box'   },
  { id: 'api',     label: 'API',     group: 'backend',  shape: 'octa'  },
  { id: 'node',    label: 'Node',    group: 'backend',  shape: 'box'   },
  { id: 'js',      label: 'JS/TS',   group: 'backend',  shape: 'box'   },
  { id: 'sql',     label: 'SQL',     group: 'data',     shape: 'cyl'   },
  { id: 'django',  label: 'Django',  group: 'backend',  shape: 'box'   },
  { id: 'react',   label: 'React',   group: 'frontend', shape: 'tetra' },
  { id: 'flutter', label: 'Flutter', group: 'mobile',   shape: 'tetra' },
  { id: 'ai',      label: 'IA',      group: 'ai',       shape: 'octa'  },
];

/** Grupos que se iluminan en cada fase del scroll. */
export const PHASE_FOCUS = {
  backend: ['backend', 'data'],
  product: ['frontend', 'mobile', 'ai'],
};

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/**
 * Layout orbital por defecto: esfera de Fibonacci achatada en Y.
 * Reparte los nodos de forma pareja sin que se lean como una rejilla.
 */
function orbitalLayout(index, total, radius = 2.75) {
  const y = 1 - (index / (total - 1)) * 2;
  const ringRadius = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN_ANGLE * index;
  return {
    x: Math.cos(theta) * ringRadius * radius,
    y: y * radius * 0.72,
    z: Math.sin(theta) * ringRadius * radius,
  };
}

/** Layout por capas: cada grupo ocupa su propio anillo a distinta altura. */
function layeredLayout(node, indexInGroup, groupSize) {
  const layer = LAYERS[node.group];
  const theta = (indexInGroup / groupSize) * Math.PI * 2 + (node.group === 'backend' ? 0.4 : 1.1);
  return {
    x: Math.cos(theta) * layer.radius,
    y: layer.y,
    z: Math.sin(theta) * layer.radius,
  };
}

/**
 * Devuelve los nodos con ambas posiciones resueltas.
 * El AnimationController interpola entre `orbital` y `layered` según el scroll.
 */
export function buildTechLayout(nodes = TECH_NODES) {
  const counters = new Map();
  const groupSizes = nodes.reduce((acc, node) => {
    acc[node.group] = (acc[node.group] || 0) + 1;
    return acc;
  }, {});

  return nodes.map((node, index) => {
    const seen = counters.get(node.group) || 0;
    counters.set(node.group, seen + 1);
    return {
      ...node,
      color: GROUP_COLORS[node.group],
      orbital: orbitalLayout(index, nodes.length),
      layered: layeredLayout(node, seen, groupSizes[node.group]),
    };
  });
}
