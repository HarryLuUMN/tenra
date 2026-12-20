# 天羅 · Tenra

**Interactive network visualization in a single browser script.** Give Tenra a pair of typed arrays to draw a graph, drag individual nodes, pan and zoom. If you only have edges, the optional WebGPU layout computes coordinates for you.

[Download the project](https://github.com/HarryLuUMN/tenra/archive/refs/heads/main.zip) · [Demo source](index.html) · [GPU measurements](benchmarks/gpu-grid/README.md) · [MIT license](LICENSE)

## Try it offline

Extract the archive and open **index.html** in a desktop browser. Choose 480, 5,000 or 50,000 nodes. Drag a node, scroll to zoom or drag the background to pan. **Run forces** restarts the live simulation. **WebGPU layout** computes a fresh layout from the same edges.

For your own page, copy [tenra.js](tenra.js) next to the HTML file. The bundle includes the WebAssembly kernels. No Julia installation, package manager, CDN or build step is required.

## Draw your first network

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

## Compute a layout from edges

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

## How the engine works

- **Rendering** uses Canvas 2D for small static networks, instanced WebGL2 for supported uniform-color networks, and a WebAssembly rasterizer for software rendering or per-node colors. The fast path draws straight edges and circular markers. Labels and arrowheads are outside its scope.
- **Interaction** runs a WebAssembly force simulation while dragging. Node pinning follows the current camera transform.
- **WebGPU layout** runs a separate multilevel Fruchterman–Reingold computation and reads the final coordinates back once. Both variants build a 256 × 256 grid. Grid32 limits the extra neighborhood to coarser levels. Grid256 retains it on all levels for greater near-field accuracy.

## Measurements

On the Apple M4 Pro, the original layout experiment used **94,893 nodes** and **6,616,827 matrix entries** from pkustk13. The symmetric matrix represents 3,260,967 unique non-loop undirected edges. Each median covers eight starts of 1,000 iterations in Edge 158.

| Layout | Median time per step | Median final sampled repulsion error |
| --- | ---: | ---: |
| Grid32 | 0.4109 ms | 1.769% |
| Grid256 | 0.5442 ms | 0.393% |
| Barnes–Hut, θ = 2 | 0.4930 ms | 8.278% |
| Barnes–Hut, θ = 1 | 0.9269 ms | 1.117% |

These figures measure GPU layout throughput on one graph. They exclude drawing and readback. The error compares sampled force vectors to a direct sum. The Barnes–Hut controls share the same GPU infrastructure. See the [protocol](benchmarks/gpu-grid/README.md) and [32 original trials](benchmarks/gpu-grid/validation.json) for scope and reproducibility.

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

Tenra grew out of [LargeGraphs.jl](https://github.com/HarryLuUMN/LargeGraphs.jl) and its [WebGPU layout experiment](https://github.com/HarryLuUMN/LargeGraphs.jl/tree/83424d457132a123d75df51b0b234f3fab070cbe/benchmarks/gpu-grid). The archived trials come from that experiment. The standalone API and demo are new to Tenra.
