/**
 * Topologías de los proyectos.
 *
 * Cada diagrama describe la arquitectura real que aparece en la descripción del
 * proyecto: no son mockups ni capturas inventadas, son las piezas que lo componen
 * y cómo se conectan. `kind` sólo cambia el tratamiento visual del nodo.
 *
 *   kind: 'core' | 'node' | 'data' | 'ai'
 */

export const DIAGRAMS = {
  listopues: {
    w: 520, h: 360,
    nodes: [
      { x: 260, y: 180, label: 'Next.js',         kind: 'core' },
      { x:  95, y:  72, label: 'WhatsApp API',    kind: 'node' },
      { x:  95, y: 288, label: 'Claude AI',       kind: 'ai'   },
      { x: 425, y:  72, label: 'Wallbit',         kind: 'node' },
      { x: 425, y: 288, label: 'Google Calendar', kind: 'node' },
      { x: 260, y: 258, label: 'Prisma',          kind: 'node' },
      { x: 260, y: 332, label: 'PostgreSQL',      kind: 'data' },
    ],
    edges: [[1, 0], [0, 2], [0, 3], [0, 4], [0, 5], [5, 6]],
  },

  tca: {
    w: 420, h: 260,
    nodes: [
      { x: 210, y: 130, label: 'TCA',              kind: 'core' },
      { x:  75, y:  60, label: 'Servicios',        kind: 'node' },
      { x:  75, y: 200, label: 'Equipo',           kind: 'node' },
      { x: 345, y:  60, label: 'Proyectos',        kind: 'node' },
      { x: 345, y: 200, label: 'Contacto',         kind: 'node' },
      { x: 210, y: 235, label: 'Firebase Hosting', kind: 'data' },
    ],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]],
  },

  posgrado: {
    w: 420, h: 270,
    nodes: [
      { x: 210, y: 135, label: 'Full Stack',       kind: 'core' },
      { x:  72, y:  62, label: 'Moodle',           kind: 'node' },
      { x: 348, y:  62, label: 'Clustering',       kind: 'ai'   },
      { x: 348, y: 205, label: 'NLP / PLN',        kind: 'ai'   },
      { x: 210, y: 245, label: 'Machine Learning', kind: 'ai'   },
      { x:  72, y: 205, label: 'Base de datos',    kind: 'data' },
    ],
    edges: [[1, 0], [0, 2], [0, 3], [0, 4], [0, 5]],
  },

  siscosed: {
    w: 400, h: 220,
    nodes: [
      { x: 200, y: 110, label: 'Python',         kind: 'core' },
      { x:  80, y:  55, label: 'Data',           kind: 'data' },
      { x: 320, y:  55, label: 'Automatización', kind: 'node' },
      { x: 200, y: 185, label: 'Backend',        kind: 'node' },
    ],
    edges: [[0, 1], [0, 2], [0, 3]],
  },

  emisist: {
    w: 400, h: 220,
    nodes: [
      { x: 200, y: 110, label: 'Web App',          kind: 'core' },
      { x:  78, y:  55, label: 'JavaScript',       kind: 'node' },
      { x: 322, y:  55, label: 'Gestión de datos', kind: 'data' },
      { x: 200, y: 185, label: 'Módulos',          kind: 'node' },
    ],
    edges: [[0, 1], [0, 2], [0, 3]],
  },

  viajeseguro: {
    w: 400, h: 230,
    nodes: [
      { x: 200, y: 112, label: 'Safety App', kind: 'core' },
      { x:  78, y:  52, label: 'Monitoreo',  kind: 'node' },
      { x: 322, y:  52, label: 'Alertas',    kind: 'node' },
      { x:  78, y: 180, label: 'Real-time',  kind: 'data' },
      { x: 322, y: 180, label: 'JavaScript', kind: 'node' },
    ],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },

  blog: {
    w: 400, h: 210,
    nodes: [
      { x: 200, y: 100, label: 'Blog',              kind: 'core' },
      { x:  80, y:  50, label: 'JavaScript',        kind: 'node' },
      { x: 320, y:  50, label: 'Frontend',          kind: 'node' },
      { x: 200, y: 175, label: 'Contenido musical', kind: 'data' },
    ],
    edges: [[0, 1], [0, 2], [0, 3]],
  },

  vapp: {
    w: 400, h: 210,
    nodes: [
      { x: 200, y: 100, label: 'Flutter', kind: 'core' },
      { x:  85, y:  50, label: 'iOS',     kind: 'node' },
      { x: 315, y:  50, label: 'Android', kind: 'node' },
      { x: 200, y: 175, label: 'UI',      kind: 'node' },
    ],
    edges: [[0, 1], [0, 2], [0, 3]],
  },

  helios: {
    w: 400, h: 210,
    nodes: [
      { x: 200, y: 100, label: 'Dart',                kind: 'core' },
      { x:  85, y:  50, label: 'Mobile',              kind: 'node' },
      { x: 315, y:  50, label: 'Componentes',         kind: 'node' },
      { x: 200, y: 175, label: 'Arquitectura limpia', kind: 'node' },
    ],
    edges: [[0, 1], [0, 2], [0, 3]],
  },
};
