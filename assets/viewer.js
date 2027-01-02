function installViewer(T, env) {
  'use strict';

  const instances = new WeakMap();
  const incoming = new WeakMap();
  const validId = id => typeof id === 'string' || Number.isFinite(id);
  const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

  function dataFor({nodes, positions, nodeCount, edges = new Uint32Array()}) {
    const n = nodeCount ?? nodes?.length ?? positions?.length / 2;
    if (!Number.isSafeInteger(n) || n < 1 || n > 200000000)
      throw new RangeError('Supply between 1 and 200,000,000 nodes');
    if (positions !== undefined && (!(positions instanceof Float32Array) || positions.length !== 2*n))
      throw new TypeError('Expected two Float32 coordinates per node');
    let ids, index, labels;
    if (nodes !== undefined) {
      if (!Array.isArray(nodes) || nodes.length !== n) throw new TypeError('Invalid nodes');
      ids = [];
      labels = [];
      index = new Map();
      const useNodes = positions === undefined && nodes.some(node => node.x !== undefined || node.y !== undefined);
      if (useNodes) positions = new Float32Array(2*n);
      for (let i = 0; i < n; i++) {
        const node = nodes[i];
        if (!node || typeof node !== 'object') throw new TypeError('Expected node objects');
        const id = node.id === undefined ? i : node.id;
        if (!validId(id) || index.has(id)) throw new TypeError('Node IDs must be unique strings or finite numbers');
        index.set(id, i);
        ids.push(id);
        labels.push(String(node.label ?? id));
        if (useNodes) {
          if (![node.x, node.y].every(Number.isFinite)) throw new TypeError('Supply both coordinates on every node');
          positions[2*i] = node.x;
          positions[2*i+1] = node.y;
        }
      }
    }
    const resolve = id => {
      const i = index ? index.get(id) : id;
      if (!Number.isInteger(i) || i < 0 || i >= n) throw new RangeError('Unknown node ID: ' + String(id));
      return i;
    };
    if (Array.isArray(edges)) {
      const pairs = new Uint32Array(2*edges.length);
      for (let j = 0; j < edges.length; j++) {
        pairs[2*j] = resolve(edges[j].source);
        pairs[2*j+1] = resolve(edges[j].target);
      }
      edges = pairs;
    }
    if (!(edges instanceof Uint32Array) || edges.length % 2) throw new TypeError('Expected endpoint pairs');
    return {n, edges, positions, ids, labels, resolve};
  }

  function optionsFor(old, opts) {
    const renderer = opts.renderer ?? old.renderer ?? 'auto';
    const layout = {type: 'static', engine: 'auto', continuous: false, ...old.layout, ...opts.layout};
    const interaction = {zoom: true, pan: true, drag: true, select: true, ...old.interaction, ...opts.interaction};
    const style = {nodeSize: 1, nodeColor: '#2563eb', edgeColor: '#94a3b8', background: '#ffffff',
      ...old.style, ...opts.style};
    const network = {...old.network, ...opts.network};
    if (!['auto','canvas','software','webgl2','webgpu'].includes(renderer) ||
        !['auto','wasm','webgpu'].includes(layout.engine) || !['force','static'].includes(layout.type))
      throw new RangeError('Unknown renderer or layout');
    if (renderer === 'canvas' && layout.type === 'force') throw new Error('Canvas mode requires a static layout');
    if ((layout.engine === 'wasm' && renderer === 'webgpu') ||
        (layout.engine === 'webgpu' && !['webgpu','auto'].includes(renderer)))
      throw new Error('Incompatible renderer and layout engine');
    if (style.edgeWidth !== undefined && (!Number.isFinite(style.edgeWidth) || style.edgeWidth < 0))
      throw new RangeError('Expected a finite non-negative edge width');
    return {renderer, layout, interaction, style, network};
  }

  function seedPositions(n) {
    const xy = new Float32Array(2*n);
    for (let i = 0; i < n; i++) {
      const angle = i * 2.399963229728653;
      const radius = Math.sqrt(i/n);
      xy[2*i] = radius * Math.cos(angle);
      xy[2*i+1] = radius * Math.sin(angle);
    }
    return xy;
  }

  // The static path uses world coordinates. Motion runs directly in canvas pixels.
  function pixelPositions(xy, {cx, cy, fit}, w, h) {
    const out = new Float32Array(xy.length);
    for (let i = 0; i < xy.length; i += 2) {
      out[i] = w/2 + (xy[i]-cx)*fit;
      out[i+1] = h/2 + (cy-xy[i+1])*fit;
    }
    return out;
  }

  function dispose(scene) {
    if (!scene) return;
    scene.events.abort();
    scene.view?.destroy();
    scene.layer.remove();
  }

  class Tenra {
    constructor(target, options = {}) {
      if (typeof document === 'undefined') throw new Error('Tenra requires a browser to mount a graph');
      const root = typeof target === 'string' ? document.querySelector(target) : target;
      if (!root || typeof root.appendChild !== 'function') throw new TypeError('Missing graph container');
      this._root = root;
      this._listeners = new Map();
      this._cleanups = [];
      this._tail = Promise.resolve();
      this._running = false;
      this._destroyed = false;
      this._camera = {x: 0, y: 0, scale: 1};
      this._selection = null;
      const pending = incoming.get(root);
      incoming.set(root, this);
      pending?.destroy();
      this.ready = this._queue(async () => {
        try {
          await this._mount(dataFor(options), optionsFor({}, options), true);
          this._assert();
        } finally {
          if (incoming.get(root) === this) incoming.delete(root);
        }
        const previous = instances.get(root);
        instances.set(root, this);
        previous?.destroy();
        this._assert();
        if (typeof ResizeObserver !== 'undefined') {
          this._observer = new ResizeObserver(() => {
            if (!this._destroyed && root.clientWidth > 72 && root.clientHeight > 72)
              this.resize().catch(() => {}); // Errors also go to the graph's error event.
          });
          this._observer.observe(root);
        }
        this._emit('ready');
        return this;
      });
    }

    get backend() { return this._scene?.backend; }
    get running() { return this._running; }

    _assert() {
      if (this._destroyed) throw new Error('Graph has been destroyed');
    }

    _current() {
      this._assert();
      if (!this._scene) throw new Error('Wait for graph.ready before using the graph');
      return this._scene;
    }

    _queue(fn) {
      const result = this._tail.then(() => {
        this._assert();
        return fn();
      });
      this._tail = result.catch(error => {
        if (!this._destroyed) this._emit('error', {error});
      });
      return result;
    }

    on(type, listener) {
      this._assert();
      if (typeof listener !== 'function') throw new TypeError('Expected an event listener');
      if (!this._listeners.has(type)) this._listeners.set(type, new Set());
      this._listeners.get(type).add(listener);
      return this;
    }

    off(type, listener) {
      this._listeners.get(type)?.delete(listener);
      return this;
    }

    _emit(type, detail = {}) {
      for (const fn of Array.from(this._listeners.get(type) || [])) {
        try { fn({type, graph: this, ...detail}); }
        catch (error) {
          if (type !== 'error' && this._listeners.get('error')?.size) this._emit('error', {error});
          else console.error(error);
        }
      }
    }

    use(plugin) {
      this._assert();
      const cleanup = plugin(this);
      if (typeof cleanup === 'function') this._cleanups.push(cleanup);
      return this;
    }

    async _mount(data, options, replace) {
      const root = this._root, w = root.clientWidth, h = root.clientHeight;
      if (!(w > 72 && h > 72)) throw new RangeError('Graph container must be larger than 72px in both dimensions');
      const {renderer, layout, style, network} = options;
      const {n, edges, positions} = data;
      const force = layout.type === 'force';
      const gpu = renderer === 'webgpu' || layout.engine === 'webgpu' ||
        (renderer === 'auto' && layout.engine === 'auto' && n >= 1000000);
      const old = this._scene;
      const layer = document.createElement('div');
      // Keep the previous graph in place until the replacement is ready.
      layer.style.cssText = 'position:fixed;top:0;left:0;overflow:hidden;visibility:hidden';
      layer.style.width = w + 'px';
      layer.style.height = h + 'px';
      const scene = {layer, events: new AbortController(), data, options, w, h, gpu, force};
      this._pending = layer;
      root.appendChild(layer);
      try {
        if (gpu) {
          if (style.labels || style.arrows || style.edgeWidth !== undefined)
            throw new Error('Labels, arrowheads and custom edge widths require a node renderer');
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
          layer.appendChild(canvas);
          scene.canvas = canvas;
          scene.backend = 'webgpu';
          scene.view = await T.networkGPU(canvas, n, edges, {...network, positions, consume: false});
          scene.baseScale = scene.view.camera[2];
        } else {
          let start = positions, screenCoordinates = false;
          if (!replace && force && old && !old.gpu && old.force) {
            start = old.xy.slice();
            for (let i = 0; i < start.length; i += 2) {
              start[i] += (w-old.w)/2;
              start[i+1] += (h-old.h)/2;
            }
            screenCoordinates = true;
          }
          start ??= seedPositions(n);
          const view = T.render(layer, start, edges, {
            renderer, software: renderer === 'software', interactive: false, hideEdges: style.edgeWidth !== undefined,
            nodeColor: style.nodeColor, size: style.nodeSize, edgeColor: style.edgeColor, background: style.background,
            simulation: force && {distance: layout.distance, strength: layout.strength, autostart: false, screenCoordinates}
          });
          scene.view = view;
          scene.canvas = view.canvas;
          scene.backend = view.backend;
          scene.xy = view.motion?.positions || pixelPositions(start, view.projection, w, h);
        }
        this._assert();
        this._bind(scene);
      } catch (error) {
        dispose(scene);
        throw error;
      } finally {
        this._pending = null;
      }
      const play = force && ((!replace && old?.options.layout.continuous === layout.continuous && old.force)
        ? this.running : layout.continuous);
      this.stop();
      if (replace || gpu) this._selection = null;
      if (replace) this._camera = {x: 0, y: 0, scale: 1};
      this._scene = scene;
      layer.style.cssText = 'position:relative;width:100%;height:100%;overflow:hidden';
      dispose(old);
      if (gpu || this._camera.scale !== 1 || this._camera.x || this._camera.y) this._paint();
      else this._decorate(scene);
      if (play) this.start();
      return this;
    }

    setData(data) {
      return this._queue(() => this._mount(dataFor(data), this._current().options, true));
    }

    setOptions(options) {
      return this._queue(() => {
        const scene = this._current();
        const next = optionsFor(scene.options, options);
        // Interaction and playback changes do not rebuild graph buffers.
        if (Object.keys(options).every(k => k === 'interaction' || k === 'layout') &&
            Object.keys(options.layout || {}).every(k => k === 'continuous')) {
          Object.assign(scene.options.interaction, next.interaction);
          if (next.layout.continuous !== scene.options.layout.continuous && scene.force)
            next.layout.continuous ? this.start() : this.stop();
          scene.options.layout = next.layout;
          return this;
        }
        return this._mount(scene.data, next, false);
      });
    }

    resize() {
      return this._queue(() => {
        const scene = this._current();
        const {clientWidth: w, clientHeight: h} = this._root;
        if (scene.gpu || (w === scene.w && h === scene.h)) return this;
        return this._mount(scene.data, scene.options, false);
      });
    }

    _paint(navigating = false) {
      const s = this._current();
      const {x, y, scale} = this._camera;
      if (s.gpu) {
        const k = s.baseScale * scale;
        s.view.camera.set([-x/k, -y/k, k]);
        if (navigating && this.running && s.data.n > 100000000) {
          this._run.navigateUntil = performance.now() + 100;
          return;
        }
        s.view.redraw();
      } else {
        s.view.setCamera(scale, x, y);
        this._decorate(s);
      }
    }

    _decorate(s) {
      const {style} = s.options;
      const {w, h, xy, data} = s;
      if (!s.overlay && this._selection === null && !style.labels && !style.arrows && !style.edgeWidth) return;
      if (!s.overlay) {
        const overlay = document.createElement('canvas');
        overlay.width = w;
        overlay.height = h;
        overlay.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
        s.layer.appendChild(overlay);
        s.overlay = overlay;
      }
      const ctx = s.overlay.getContext('2d');
      const {scale, x, y} = this._camera;
      const ox = w/2*(1-scale) + x, oy = h/2*(1-scale) + y;
      const r = Math.max(2, 2.4*style.nodeSize);
      ctx.clearRect(0, 0, w, h);
      if (style.arrows || style.edgeWidth) {
        const edges = data.edges;
        ctx.strokeStyle = ctx.fillStyle = style.edgeColor;
        ctx.lineWidth = style.edgeWidth || 1;
        ctx.beginPath();
        for (let i = 0; i < edges.length; i += 2) {
          const a = edges[i]*2, b = edges[i+1]*2;
          const ax = xy[a]*scale+ox, ay = xy[a+1]*scale+oy;
          const bx = xy[b]*scale+ox, by = xy[b+1]*scale+oy;
          const d = Math.hypot(bx-ax, by-ay);
          if (d < 2*r+1) continue;
          const u = (bx-ax)/d, v = (by-ay)/d;
          const tipX = bx-u*r, tipY = by-v*r;
          if (style.edgeWidth) {
            ctx.moveTo(ax+u*r, ay+v*r);
            ctx.lineTo(tipX, tipY);
          }
          if (style.arrows && d >= 2*r+7) {
            ctx.moveTo(tipX-7*u+3*v, tipY-7*v-3*u);
            ctx.lineTo(tipX, tipY);
            ctx.lineTo(tipX-7*u-3*v, tipY-7*v+3*u);
          }
        }
        ctx.stroke();
      }
      if (style.labels) {
        ctx.font = '12px system-ui, sans-serif';
        ctx.fillStyle = style.nodeColor;
        ctx.textBaseline = 'middle';
        for (let i = 0; i < data.n; i++) {
          const px = xy[2*i]*scale+ox, py = xy[2*i+1]*scale+oy;
          if (px >= 0 && px <= w && py >= 0 && py <= h)
            ctx.fillText(data.labels?.[i] ?? String(i), px+r+4, py);
        }
      }
      if (this._selection !== null) {
        const i = this._selection * 2;
        ctx.beginPath();
        ctx.arc(xy[i]*scale+ox, xy[i+1]*scale+oy, r+5, 0, Math.PI*2);
        ctx.lineWidth = 2;
        ctx.strokeStyle = style.nodeColor;
        ctx.stroke();
      }
    }

    _force() {
      const s = this._current();
      if (!s.force) throw new Error('Set layout.type to "force" before advancing the simulation');
      return s;
    }

    start() {
      const scene = this._force();
      if (this.running) return this;
      this._running = true;
      const run = this._run = {};
      const next = async () => {
        if (run !== this._run) return;
        try {
          if (performance.now() < run.navigateUntil) {
            await scene.view.redrawFrame();
            if (run === this._run) this._raf = requestAnimationFrame(next);
            return;
          }
          if (scene.gpu) await scene.view.frame();
          else {
            scene.view.motion.tick();
            this._decorate(scene);
          }
          if (run !== this._run) return;
          this._emit('tick');
          if (run !== this._run) return;
          if (!scene.gpu && scene.view.motion.alpha <= .001) this.stop();
          else this._raf = requestAnimationFrame(next);
        } catch (error) {
          if (run === this._run) {
            this.stop();
            this._emit('error', {error});
          }
        }
      };
      this._raf = requestAnimationFrame(next);
      return this;
    }

    stop() {
      if (this._running) cancelAnimationFrame(this._raf);
      if (this._run?.navigateUntil > performance.now() && !this._destroyed) this._scene.view.redraw();
      this._running = false;
      this._run = null;
      return this;
    }

    restart() {
      this._force().view.motion?.reheat();
      return this.start();
    }

    step(count = 1) {
      return this._queue(async () => {
        const s = this._force();
        if (!Number.isSafeInteger(count) || count < 1) throw new RangeError('Expected a positive step count');
        if (s.gpu) {
          for (let i = 0; i < count; i++) {
            this._assert();
            await s.view.step();
          }
          this._paint();
          await s.view.done();
          this._assert();
        } else {
          s.view.motion.tick(count);
          this._decorate(s);
        }
        this._emit('tick');
        return this;
      });
    }

    zoom(factor) {
      this._assert();
      if (!Number.isFinite(factor) || factor <= 0) throw new RangeError('Expected a positive zoom factor');
      const cam = this._camera, scale = clamp(cam.scale*factor, .25, this._current().gpu ? 1024 : 8);
      cam.x *= scale/cam.scale;
      cam.y *= scale/cam.scale;
      cam.scale = scale;
      this._paint(true);
      this._emit('zoom', {scale});
      return this;
    }

    pan(dx, dy) {
      this._current();
      if (![dx, dy].every(Number.isFinite)) throw new RangeError('Expected finite pan offsets');
      this._camera.x += dx;
      this._camera.y += dy;
      this._paint(true);
      return this;
    }

    fit() {
      const {xy, w, h, gpu} = this._current();
      if (gpu) return this.reset();
      let l = Infinity, r = -Infinity, t = Infinity, b = -Infinity;
      for (let i = 0; i < xy.length; i += 2) {
        l = Math.min(l, xy[i]);
        r = Math.max(r, xy[i]);
        t = Math.min(t, xy[i+1]);
        b = Math.max(b, xy[i+1]);
      }
      const scale = l === r && t === b ? 1 : clamp(Math.min((w-72)/(r-l), (h-72)/(b-t)), .25, 8);
      this._camera = {scale, x: (w-l-r)/2*scale, y: (h-t-b)/2*scale};
      this._paint();
      return this;
    }

    reset() {
      this._camera = {x: 0, y: 0, scale: 1};
      this._paint();
      return this;
    }

    selectNode(id) {
      const s = this._current();
      if (s.gpu) throw new Error('Individual selection requires a node renderer');
      this._selection = id === null ? null : s.data.resolve(id);
      this._decorate(s);
      return this;
    }

    focusNode(id) {
      const {gpu, xy, data, w, h} = this._current();
      if (gpu) throw new Error('Individual focus requires a node renderer');
      const i = 2*data.resolve(id);
      const cam = this._camera;
      cam.x = (w/2-xy[i])*cam.scale;
      cam.y = (h/2-xy[i+1])*cam.scale;
      this._paint();
      return this;
    }

    async getPositions(count) {
      const {gpu, xy, data, w, h, view, baseScale} = this._current();
      const n = count ?? data.n;
      if (!Number.isInteger(n) || n < 1 || n > data.n) throw new RangeError('Invalid position count');
      if (!gpu) return xy.slice(0, n*2);
      const result = await view.positionsAt(n);
      this._assert();
      for (let i = 0; i < result.length; i += 2) {
        result[i] = w/2 + result[i]*baseScale;
        result[i+1] = h/2 + result[i+1]*baseScale;
      }
      return result;
    }

    async exportPNG() {
      const {view, canvas, overlay, w, h} = this._current();
      const output = document.createElement('canvas');
      output.width = w;
      output.height = h;
      const ctx = output.getContext('2d');
      view.redraw();
      ctx.drawImage(canvas, 0, 0);
      if (overlay) ctx.drawImage(overlay, 0, 0);
      return new Promise((resolve, reject) => output.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('PNG encoding failed'));
      }, 'image/png'));
    }

    _bind(s) {
      const {canvas, data, xy, view, w, h, force, gpu} = s;
      const io = s.options.interaction;
      const listen = (name, fn, passive = true) =>
        canvas.addEventListener(name, fn, {signal: s.events.signal, passive});
      const point = e => {
        const box = canvas.getBoundingClientRect();
        return {x: (e.clientX-box.left)*w/box.width, y: (e.clientY-box.top)*h/box.height};
      };
      const world = p => {
        const cam = this._camera;
        return {x: (p.x-w/2-cam.x)/cam.scale+w/2, y: (p.y-h/2-cam.y)/cam.scale+h/2};
      };
      const node = p => {
        if (gpu) return -1;
        const {x, y} = world(p);
        let item = -1, best = (8/this._camera.scale)**2;
        for (let j = 0; j < xy.length; j += 2) {
          const d2 = (x-xy[j])**2 + (y-xy[j+1])**2;
          if (d2 < best) { best = d2; item = j/2; }
        }
        return item;
      };
      const edge = p => {
        const {x, y} = world(p), pairs = data.edges;
        let item = -1, best = (Math.max(4, (s.options.style.edgeWidth || 1)/2)/this._camera.scale)**2;
        for (let i = 0; i < pairs.length; i += 2) {
          const a = pairs[i]*2, b = pairs[i+1]*2;
          const dx = xy[b]-xy[a], dy = xy[b+1]-xy[a+1];
          const u = x-xy[a], v = y-xy[a+1];
          const t = clamp((dx*u+dy*v)/(dx*dx+dy*dy || 1), 0, 1);
          const d2 = (u-t*dx)**2 + (v-t*dy)**2;
          if (d2 < best) { best = d2; item = i/2; }
        }
        return item;
      };
      const details = (index, p) => ({index, id: index < 0 ? null : data.ids?.[index] ?? index, ...p});
      let drag = null, hover = -1;
      if (io.zoom) listen('wheel', e => {
        e.preventDefault();
        this.zoom(e.deltaY > 0 ? 1/1.1 : 1.1);
      }, false);
      listen('pointerdown', e => {
        if (e.button !== 0 || drag) return;
        const p = point(e);
        canvas.setPointerCapture(e.pointerId);
        drag = {pointer: e.pointerId, index: node(p), origin: p, last: p, moved: false};
      });
      listen('pointermove', e => {
        if (!drag) {
          if (gpu || !this._listeners.get('nodeHover')?.size) return;
          const p = point(e), index = node(p);
          if (index !== hover) {
            hover = index;
            this._emit('nodeHover', details(index, p));
          }
          return;
        }
        if (e.pointerId !== drag.pointer) return;
        const p = point(e), {last, origin, index} = drag;
        if (!drag.moved && Math.hypot(p.x-origin.x, p.y-origin.y) < 3) return;
        drag.moved = true;
        drag.last = p;
        if (io.drag && force && index >= 0) {
          const {x, y} = world(p);
          view.motion.pin(index, x, y);
          this.start();
          this._emit('nodeDrag', details(index, p));
        } else if (io.pan) this.pan(p.x-last.x, p.y-last.y);
      });
      listen('pointerleave', () => {
        if (hover < 0) return;
        hover = -1;
        this._emit('nodeHover', details(-1));
      });
      const release = e => {
        if (!drag || e.pointerId !== drag.pointer) return;
        const {moved, index} = drag;
        drag = null;
        view.motion?.release();
        if (gpu || moved || e.type !== 'pointerup') return;
        const p = point(e);
        if (io.select) this.selectNode(index < 0 ? null : data.ids?.[index] ?? index);
        if (index >= 0) this._emit('nodeClick', details(index, p));
        else if (this._listeners.get('edgeClick')?.size) {
          const index = edge(p);
          if (index >= 0) this._emit('edgeClick', {index, ...p});
        }
      };
      listen('pointerup', release);
      listen('pointercancel', release);
      listen('lostpointercapture', release);
    }

    destroy() {
      if (this._destroyed) return;
      this._destroyed = true;
      this.stop();
      this._observer?.disconnect();
      this._pending?.remove();
      if (incoming.get(this._root) === this) incoming.delete(this._root);
      if (instances.get(this._root) === this) instances.delete(this._root);
      this._emit('destroy');
      for (const cleanup of this._cleanups.reverse()) {
        try { cleanup(); }
        catch (error) { this._emit('error', {error}); }
      }
      dispose(this._scene);
      this._listeners.clear();
      this._cleanups = [];
      this._scene = this._root = this._observer = null;
    }
  }

  T.Tenra = Tenra;
  T.createGraph = (target, options) => new Tenra(target, options);
}
