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
  sabiduria: {
    w: 520, h: 360,
    nodes: [
      { x: 260, y: 170, label: 'Django REST',    kind: 'core' },
      { x:  90, y:  64, label: 'React',          kind: 'node' },
      { x:  90, y: 170, label: 'Moodle',         kind: 'node' },
      { x: 430, y:  64, label: 'SBERT',          kind: 'ai'   },
      { x: 430, y: 140, label: 'TF-IDF',         kind: 'ai'   },
      { x: 430, y: 216, label: 'Clustering',     kind: 'ai'   },
      { x: 260, y:  64, label: 'JWT',            kind: 'node' },
      { x:  90, y: 276, label: 'OCR',            kind: 'ai'   },
      { x: 260, y: 276, label: 'MySQL',          kind: 'data' },
      { x: 430, y: 316, label: 'Docker + Nginx', kind: 'data' },
    ],
    edges: [[1, 0], [2, 0], [0, 6], [0, 3], [0, 4], [0, 5], [7, 0], [0, 8], [8, 9]],
  },

  transcripcion: {
    w: 440, h: 260,
    nodes: [
      { x: 220, y: 125, label: 'FastAPI',       kind: 'core' },
      { x:  75, y:  55, label: 'Audio',         kind: 'node' },
      { x: 365, y:  55, label: 'WhisperX',      kind: 'ai'   },
      { x: 365, y: 195, label: 'pyannote',      kind: 'ai'   },
      { x:  75, y: 195, label: 'Sesiones',      kind: 'data' },
      { x: 220, y: 232, label: 'Export Word',   kind: 'node' },
    ],
    edges: [[1, 0], [0, 2], [0, 3], [0, 4], [0, 5]],
  },

  listopues: {
    w: 440, h: 270,
    nodes: [
      { x: 220, y: 125, label: 'Next.js',         kind: 'core' },
      { x:  80, y:  55, label: 'WhatsApp API',    kind: 'node' },
      { x: 360, y:  55, label: 'Agente LLM',      kind: 'ai'   },
      { x: 360, y: 195, label: 'Google Calendar', kind: 'node' },
      { x:  80, y: 195, label: 'Pagos',           kind: 'node' },
      { x: 220, y: 245, label: 'Prisma + PostgreSQL', kind: 'data' },
    ],
    edges: [[1, 0], [0, 2], [0, 3], [0, 4], [0, 5]],
  },

  emisist: {
    w: 420, h: 240,
    nodes: [
      { x: 210, y: 115, label: 'Node.js',          kind: 'core' },
      { x:  80, y:  50, label: 'Flutter Web',      kind: 'node' },
      { x: 340, y:  50, label: 'Evaluación',       kind: 'node' },
      { x:  80, y: 190, label: '30–50 docentes',   kind: 'node' },
      { x: 340, y: 190, label: 'Servidor EMI',     kind: 'data' },
    ],
    edges: [[1, 0], [0, 2], [3, 1], [0, 4]],
  },

  primerpaso: {
    w: 420, h: 240,
    nodes: [
      { x: 210, y: 115, label: 'Stellar',    kind: 'core' },
      { x:  80, y:  50, label: 'Ahorro',     kind: 'node' },
      { x: 340, y:  50, label: 'USDC',       kind: 'data' },
      { x: 340, y: 190, label: 'Préstamo',   kind: 'node' },
      { x:  80, y: 190, label: 'Garantía',   kind: 'data' },
    ],
    edges: [[1, 0], [0, 2], [0, 3], [1, 4], [4, 3]],
  },

  minertrace: {
    w: 420, h: 240,
    nodes: [
      { x: 210, y: 115, label: 'Soroban',      kind: 'core' },
      { x:  80, y:  50, label: 'Registro',     kind: 'node' },
      { x: 340, y:  50, label: 'Stellar',      kind: 'data' },
      { x:  80, y: 190, label: 'Procedencia',  kind: 'node' },
      { x: 340, y: 190, label: 'Verificación', kind: 'node' },
      { x: 210, y: 220, label: 'Railway',      kind: 'data' },
    ],
    edges: [[1, 0], [0, 2], [3, 1], [0, 4], [0, 5]],
  },

  webxr: {
    w: 420, h: 230,
    nodes: [
      { x: 210, y: 110, label: 'A-Frame / WebXR', kind: 'core' },
      { x:  80, y:  48, label: 'Flutter',         kind: 'node' },
      { x: 340, y:  48, label: 'Escena 3D',       kind: 'node' },
      { x:  80, y: 180, label: 'Gamepad',         kind: 'node' },
      { x: 340, y: 180, label: 'Cliente',         kind: 'data' },
    ],
    edges: [[1, 0], [0, 2], [3, 0], [0, 4]],
  },

  tca: {
    w: 420, h: 240,
    nodes: [
      { x: 210, y: 115, label: 'Firebase',          kind: 'core' },
      { x:  80, y:  50, label: 'Angular',           kind: 'node' },
      { x: 340, y:  50, label: 'TypeScript',        kind: 'node' },
      { x:  80, y: 190, label: 'Sitio institucional', kind: 'node' },
      { x: 340, y: 190, label: 'Hosting',           kind: 'data' },
    ],
    edges: [[1, 0], [2, 0], [3, 0], [0, 4]],
  },
};
