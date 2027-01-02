# Low-level browser API

[Full documentation](https://harryluumn.github.io/tenra/) · [Managed graphs](https://harryluumn.github.io/tenra/#create) · [Persistent GPU layout](https://harryluumn.github.io/tenra/#session) · [TypeScript declarations](../tenra.d.ts)

[Tenra](../README.md) · [Examples](https://github.com/HarryLuUMN/tenra-gallery/tree/main/examples) · [Development](development.md)

Load [tenra.js](../tenra.js) before calling `Tenra`. Use `render` for supplied coordinates, `layoutGPU` to compute a layout once, and `networkGPU` to keep the large graph simulation on the GPU.

## Coordinates and rendering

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

| Call | Behavior |
| --- | --- |
| `Tenra.render(id, xy, edges, options)` | Fits the network to a container. Replaces the previous Tenra view in that container. |
| `view.setCamera(scale, x, y)` | Sets absolute zoom from 0.25 to 8 and pan in pixels. Use `(1, 0, 0)` to reset. |
| `view.redraw()` / `view.destroy()` | Repaints the view or stops motion and removes the canvas. |
| `view.motion.restart()` / `stop()` / `tick(n)` | Controls live simulation when enabled. Current screen coordinates are in `view.motion.positions`. |
| `Tenra.force(xy, edges, settings)` | Creates a standalone WebAssembly simulation. Call `step(n)` to advance it. |
| `await Tenra.layoutGPU(n, edges, options)` | Returns a new Float32Array of positions. Accepts 1–10,000 steps, an integer seed and cutoff 32 or 256. |

Omit `simulation` for fixed positions. Pass `simulation: true` for automatic motion or `{ autostart: false }` as its value to start on drag. Color options accept six-digit hex strings. Use `colors` with one packed 0xRRGGBB Uint32 per node for individual colors. Marker size is a multiplier in (0, 2]. Remount after resizing the container.

## Compute a layout from an edge list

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

WebGPU requires a compatible adapter and a secure browser context. If a local file cannot access WebGPU, serve the directory containing your page with `python3 -m http.server 8000 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8000/). The viewer and live simulation work with supplied positions when WebGPU is unavailable.

## Large networks

Use a sized canvas and a flat `Uint32Array` of endpoint pairs. Include isolated nodes in `vertexCount`. The example computes 64 steps, fits the first neighborhood and draws a paused view.

```js
const view = await Tenra.networkGPU(canvas, vertexCount, edges, {
  monochrome: true, opacity: 0.16, neighborhoods: 8
});
for (let i = 0; i < 64; i++) await view.step();
view.select(0);
await view.fit();
view.redraw();
```

| Call | Effect |
| --- | --- |
| `view.select(i)` | Select a zero-based sample listed in `view.neighborhoods`. Use `null` for the full density view. |
| `await view.fit()` | Fit the camera to the selected view. |
| `view.redraw()` | Draw without advancing the solver. |
| `await view.step()` | Advance the whole graph without painting. |
| `await view.frame()` | Draw and advance one step. Call from an animation loop for continuous updates. |
| `await view.done()` | Wait for submitted GPU work to complete. |
| `view.destroy()` | Release the device after stopping the animation loop. |

For WebGPU graphs above 100 million nodes, the continuous viewer holds positions fixed during pan and zoom and resumes layout 100 ms after the last input. Camera redraws do not emit simulation ticks. Direct networkGPU callers can use `await view.redrawFrame(onComplete)` for a paced redraw without integration, then return to `await view.frame()`.

The explicit network solver integrates every edge. It estimates long-range repulsion from up to 4,096 sources. The full view samples up to 32,768 lines by default. Use `edgeBudget` to adjust the display limit. See the [algorithm and memory notes](../benchmarks/network/README.md#api) and [example notebook](https://github.com/HarryLuUMN/tenra-gallery/blob/main/examples/Network.ipynb).

## How the engine works

- **Rendering** uses Canvas 2D for small static networks, instanced WebGL2 for supported uniform-color networks, and a WebAssembly rasterizer for software rendering or per-node colors. The fast path draws straight edges and circular markers. Labels and arrowheads are outside its scope.
- **Interaction** runs a WebAssembly force simulation while dragging. Node pinning follows the current camera transform.
- **WebGPU layout** runs a separate multilevel Fruchterman–Reingold computation and reads the final coordinates back once. Both variants build a 256 × 256 grid. Grid32 limits the extra neighborhood to coarser levels. Grid256 retains it on all levels for greater near-field accuracy.
