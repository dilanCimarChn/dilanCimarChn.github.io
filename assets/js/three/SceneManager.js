import * as THREE from 'three';

/**
 * Envoltorio de renderer + escena + cámara + bucle.
 *
 * Responsabilidades: crear el contexto, mantener el tamaño sincronizado con el
 * canvas, ejecutar el bucle sólo cuando la escena está visible y liberar todos
 * los recursos al destruirse.
 */
export class SceneManager {
  constructor({ canvas, budget, fov = 42, near = 0.1, far = 60, position = [0, 0, 7] }) {
    this.canvas = canvas;
    this.budget = budget;
    this.updaters = [];
    this.running = false;
    this.visible = true;
    this.clock = new THREE.Clock();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: budget.antialias,
      powerPreference: 'high-performance',
      failIfMajorPerformanceCaveat: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, budget.pixelRatio));
    this.renderer.setClearColor(0x000000, 0);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(fov, 1, near, far);
    this.camera.position.set(...position);

    this._onResize = this._resize.bind(this);
    this._onVisibility = () => this._sync();
    this._onContextLost = (event) => {
      event.preventDefault();
      this.running = false;
    };

    this.resizeObserver = new ResizeObserver(this._onResize);
    this.resizeObserver.observe(canvas);
    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibility);
    canvas.addEventListener('webglcontextlost', this._onContextLost, false);

    // Pausa el bucle cuando el canvas sale del viewport.
    this.intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        this.visible = entry.isIntersecting;
        this._sync();
      },
      { rootMargin: '120px' },
    );
    this.intersectionObserver.observe(canvas);

    this._resize();
  }

  add(object) {
    this.scene.add(object);
    return object;
  }

  /** Registra una función que recibe (delta, elapsed) en cada frame. */
  addUpdater(fn) {
    this.updaters.push(fn);
    return () => {
      this.updaters = this.updaters.filter((entry) => entry !== fn);
    };
  }

  get size() {
    return { width: this.width, height: this.height };
  }

  _resize() {
    const rect = this.canvas.getBoundingClientRect();
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    if (width === this.width && height === this.height) return;

    this.width = width;
    this.height = height;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.renderOnce();
  }

  _sync() {
    const shouldRun = this.wanted && this.visible && !document.hidden;
    if (shouldRun === this.running) return;
    this.running = shouldRun;
    if (shouldRun) {
      this.clock.getDelta();
      this.frame = requestAnimationFrame(this._tick);
    } else if (this.frame) {
      cancelAnimationFrame(this.frame);
      this.frame = null;
    }
  }

  _tick = () => {
    if (!this.running) return;
    this.frame = requestAnimationFrame(this._tick);
    // Delta acotado: evita saltos tras un cambio de pestaña.
    const delta = Math.min(this.clock.getDelta(), 0.05);
    for (const update of this.updaters) update(delta, this.clock.elapsedTime);
    this.renderer.render(this.scene, this.camera);
  };

  start() {
    this.wanted = true;
    this._sync();
  }

  stop() {
    this.wanted = false;
    this._sync();
  }

  /** Un único frame, para escenas estáticas (movimiento reducido). */
  renderOnce() {
    for (const update of this.updaters) update(0, this.clock.elapsedTime);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    this.resizeObserver.disconnect();
    this.intersectionObserver.disconnect();
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);
    this.canvas.removeEventListener('webglcontextlost', this._onContextLost);

    this.scene.traverse((object) => {
      object.geometry?.dispose();
      const material = object.material;
      if (Array.isArray(material)) material.forEach((entry) => entry.dispose());
      else material?.dispose();
    });
    this.scene.clear();
    this.updaters.length = 0;
    this.renderer.dispose();
  }
}
