<p align="center">
  <img src="docs/tenra.webp" width="100%" alt="天羅 · Tenra — a star weaver draws a network of constellations">
</p>

<h1 align="center">Tenra · Network Visualization Engine for Fast Redering</h1>

<p align="center">
  Explore a graph in your browser with one JavaScript file.<br>
  Drag nodes, follow connections and compute layouts on the GPU.
</p>

<p align="center">
  <a href="https://github.com/HarryLuUMN/tenra/archive/refs/heads/main.zip"><strong>Download demo</strong></a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a> &nbsp;·&nbsp;
  <a href="#browser-api">API</a> &nbsp;·&nbsp;
  <a href="#performance">Benchmarks</a> &nbsp;·&nbsp;
  <a href="LICENSE">MIT license</a>
</p>

## Starweave

Open [starweave.html](starweave.html) from the extracted archive or save the raw HTML locally. The single file includes the renderer and a seeded synthetic network. It runs offline with WebGL 2 and floating-point color targets.

Choose **Pulse** to send a wave through seven spiral communities. Drag a star to pull on its neighbors, hold Shift while dragging to pan, or scroll to zoom. Select a constellation name to fly in. **Orbit** starts a camera tour.

Each node has two outgoing links. A GPU pass integrates damped springs, a restoring force toward the spiral layout, a slow moving field and pointer forces. All nodes and links are submitted each frame with links enabled. An HDR pass keeps dense regions colored. This scene uses a designed starting layout, separate from the WebGPU layout benchmark below.

**Find limit** sweeps preset sizes up to four million nodes with motion, links, pan and zoom enabled. It chooses the largest tested tier averaging at least 55 FPS with a 95th percentile frame interval of at most 22 ms. Each tier runs for 3.2 seconds including 0.6 seconds of warmup. Timing uses browser animation callbacks and excludes graph construction and the final GPU state check. Keep the window visible. Results vary with device, window size and refresh rate.

The default is **1,750,000 nodes and 3,500,000 links**. A local Microsoft Edge run on macOS at a 1788 × 1101 drawing buffer yielded the following results. To repeat this short sweep, open `starweave.html#bench=1750000`. These are interaction timings for this scene only.

| Nodes | Average FPS | p95 interval |
| ---: | ---: | ---: |
| 1,750,000 | 68.7 | 17.6 ms |
| 2,000,000 | 58.6 | 25.0 ms |
| 2,500,000 | 49.2 | 25.5 ms |
| 3,000,000 | 41.5 | 33.4 ms |

## Explore the demo

Extract the [ZIP archive](https://github.com/HarryLuUMN/tenra/archive/refs/heads/main.zip) and open [index.html](index.html) in a desktop browser. Start with 480 nodes or switch to 5,000 or 50,000. Everything runs locally.

| To explore the graph | Action |
| --- | --- |
| Move a node and watch its neighbors respond | Drag the node |
| Navigate the network | Drag the background to pan and scroll to zoom |
| Restart the live simulation | Choose **Run forces** |
| Compute a fresh layout from the edges | Choose **WebGPU layout** |

<img src="docs/network.webp" width="100%" alt="Seven connected clusters rendered in indigo, blue, teal and orange">

<p align="center"><sub>903 nodes · 1,542 edges · Synthetic network rendered by Tenra’s WebAssembly rasterizer</sub></p>

## Quick start

Copy [tenra.js](tenra.js) next to your HTML file. The script includes the WebAssembly kernels and runs without a package manager, CDN or build step.

```html
<div id="network" style="height:480px"></div>
<script src="./tenra.js"></script>
<script>
  const xy = new Float32Array([0, 0, 1, 0, 0.5, 0.8, 1.5, 0.8]);
  const edges = new Uint32Array([0, 1, 1, 2, 2, 0, 2, 3]);
  const view = Tenra.render("network", xy, edges, {
    nodeColor: "#1239b5",
    edgeColor: "#a1b4d2",
    size: 1.5,
    simulation: { autostart: false, distance: 80 }
  });
</script>
```

Coordinates are interleaved x/y pairs with positive y pointing up. Each edge is a pair of zero-based node indices. Supply each undirected edge once. Give the container a visible width and height above 72 CSS pixels.

<details>
<summary><strong>Only have edges? Compute positions with WebGPU</strong></summary>

In the page above, replace the coordinate and rendering code with the following script after loading Tenra.

```js
async function draw() {
  const edges = new Uint32Array([0, 1, 1, 2, 2, 0, 2, 3]);
  const xy = await Tenra.layoutGPU(4, edges, {
    steps: 300, cutoff: 32, seed: 42
  });
  return Tenra.render("network", xy, edges, {
    simulation: { autostart: false }
  });
}
draw().catch(console.error);
```

WebGPU requires a compatible adapter and a secure browser context. If a local file cannot access WebGPU, serve the directory with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). The viewer and live simulation work with supplied positions when WebGPU is unavailable.

</details>

## Browser API

| Call | Behavior |
| --- | --- |
| `Tenra.render(id, xy, edges, options)` | Fits the network to a container. Replaces the previous Tenra view in that container. |
| `view.setCamera(scale, x, y)` | Sets absolute zoom from 0.25 to 8 and pan in pixels. Use `(1, 0, 0)` to reset. |
| `view.redraw()` / `view.destroy()` | Repaints the view or stops motion and removes the canvas. |
| `view.motion.restart()` / `stop()` / `tick(n)` | Controls live simulation when enabled. Current screen coordinates are in `view.motion.positions`. |
| `Tenra.force(xy, edges, settings)` | Creates a standalone WebAssembly simulation. Call `step(n)` to advance it. |
| `await Tenra.layoutGPU(n, edges, options)` | Returns a new Float32Array of positions. Accepts 1–10,000 steps, an integer seed and cutoff 32 or 256. |

Omit `simulation` for fixed positions. Pass `simulation: true` for automatic motion or `{ autostart: false }` as its value to start on drag. Color options accept six-digit hex strings. Use `colors` with one packed 0xRRGGBB Uint32 per node for individual colors. Marker size is a multiplier in (0, 2]. Remount after resizing the container.

## Performance

On **94,893 nodes**, Grid32 took **0.4109 ms per layout step** and Grid256 had the lowest sampled force error. Choose a cutoff based on the speed and precision your graph needs.

| Layout | Median step | Median final force error |
| --- | ---: | ---: |
| **Grid32** | **0.4109 ms** | 1.769% |
| Grid256 | 0.5442 ms | **0.393%** |
| Barnes–Hut, θ = 2 | 0.4930 ms | 8.278% |
| Barnes–Hut, θ = 1 | 0.9269 ms | 1.117% |

[Reproduce the experiment](benchmarks/gpu-grid/README.md) · [Inspect all 32 trials](benchmarks/gpu-grid/validation.json)

<details>
<summary>Hardware, dataset and measurement boundaries</summary>

On the Apple M4 Pro, the original layout experiment used **94,893 nodes** and **6,616,827 matrix entries** from pkustk13. The symmetric matrix represents 3,260,967 unique non-loop undirected edges. Each median covers eight starts of 1,000 iterations in Edge 158.

These figures measure GPU layout throughput on one graph. They exclude drawing and readback. The error compares sampled force vectors to a direct sum. The Barnes–Hut controls share the same GPU infrastructure.

</details>

## How the engine works

- **Rendering** uses Canvas 2D for small static networks, instanced WebGL2 for supported uniform-color networks, and a WebAssembly rasterizer for software rendering or per-node colors. The fast path draws straight edges and circular markers. Labels and arrowheads are outside its scope.
- **Interaction** runs a WebAssembly force simulation while dragging. Node pinning follows the current camera transform.
- **WebGPU layout** runs a separate multilevel Fruchterman–Reingold computation and reads the final coordinates back once. Both variants build a 256 × 256 grid. Grid32 limits the extra neighborhood to coarser levels. Grid256 retains it on all levels for greater near-field accuracy.

## Development

Use Node.js 22 and Python 3. Run these commands from the repository root.

```sh
npm install
npm run build
npm test
cd benchmarks/gpu-grid
python3 analyze.py
```

Edit the [source modules](assets/) and rebuild the checked-in bundle. To modify the C kernels, run `sh assets/raster/build.sh` and `sh assets/raster/build-force.sh` with a wasm32-capable Clang and wasm-ld before rebuilding. The tests use @napi-rs/canvas. The demo uses no external packages.

Tenra grew out of [Tenra.jl](https://github.com/HarryLuUMN/tenra.jl) (formerly LargeGraphs.jl) and its [WebGPU layout experiment](https://github.com/HarryLuUMN/tenra.jl/tree/83424d457132a123d75df51b0b234f3fab070cbe/benchmarks/gpu-grid). The archived trials come from that experiment. The standalone API and demo are new to Tenra.
