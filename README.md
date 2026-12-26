<p align="center">
  <img src="docs/tenra.webp" width="100%" alt="天羅 · Tenra — a star weaver draws a network of constellations">
</p>

<h1 align="center">Tenra · Network Visualization Engine for Fast Rendering</h1>

<p align="center">
  Explore a graph in your browser with one JavaScript file.<br>
  Drag nodes, follow connections and compute layouts on the GPU.
</p>

<p align="center">
  <a href="https://github.com/HarryLuUMN/tenra/archive/refs/heads/main.zip"><strong>Download demo</strong></a> &nbsp;·&nbsp;
  <a href="#general-networks-with-100-million-vertices">100M network</a> &nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a> &nbsp;·&nbsp;
  <a href="#browser-api">API</a> &nbsp;·&nbsp;
  <a href="#performance">Benchmarks</a> &nbsp;·&nbsp;
  <a href="LICENSE">MIT license</a>
</p>

## Starweave

[Download the comparison gallery](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/benchmarks/galaxy/Starweave-Gallery.html) and open the saved HTML in Edge or Chrome. Use the shared WASM layout to compare renderers or the end-to-end mode to compare live systems. [Gallery controls and measurements](benchmarks/galaxy/README.md)

Open [starweave.html](examples/starweave.html) from the extracted archive or save the raw HTML locally. The single file includes the renderer and a seeded synthetic network. It runs offline with WebGL 2 and floating-point color targets.

Choose **Pulse** to send a wave through seven spiral communities. Drag a star to pull on its neighbors, hold Shift while dragging to pan, or scroll to zoom. Select a constellation name to fly in. **Orbit** starts a camera tour.

Each node has two outgoing links. A GPU pass integrates damped springs, a restoring force toward the spiral layout and pointer forces. Every active step updates all nodes and springs. Zooming past a community skips its offscreen stars and internal lines while keeping its links to other communities. An HDR pass keeps dense regions colored. This scene uses a designed starting layout, separate from the WebGPU layout benchmark below.

**Find limit** sweeps preset sizes up to four million nodes with motion, links, pan and zoom enabled. It chooses the largest tested tier averaging at least 55 FPS with a 95th percentile frame interval of at most 22 ms. Each tier runs for 3.2 seconds including 0.6 seconds of warmup. Timing uses browser animation callbacks and excludes graph construction and the final GPU state check. Keep the window visible. Results vary with device, window size and refresh rate.

The default is **1,750,000 nodes and 3,500,000 links**. At 1788 × 1101 on an Apple M4 Pro in Edge 159, this tier averaged 65.8 and 68.7 FPS in two short sweeps. Its p95 frame interval was 25.0 and 17.6 ms respectively. The 1.5M tier passed both times. The 2M tier exceeded 22 ms in both runs. [Inspect all five tiers](benchmarks/compare/README.md#live-browser-sweep) or open `examples/starweave.html#bench=1500000` to try it locally.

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

[Download Tenra-Starter.zip](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/Tenra-Starter.zip), extract it and open [quickstart.html](examples/quickstart.html) in your browser.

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

[Optimization history (中文)](benchmarks/optimization-history.md) · [25 paired measurements (CSV)](benchmarks/optimization-history.csv)

On an Apple M4 Pro, a **300-step WebGPU layout** of 94,893 nodes and 3,260,967 undirected edges took **127.65 ms** with Grid32, down from 205.50 ms. This measures the public call through returned coordinates, including graph preparation and GPU setup.

| Operation | [Previous version](https://github.com/HarryLuUMN/tenra/commit/0428fa36b93eb71dc82c9dfbbec7fef3b07c37ce) | Current | Speedup |
| --- | ---: | ---: | ---: |
| Grid32, 300 steps | 205.50 ms | 127.65 ms | **1.61×** |
| Grid256, 300 steps | 273.25 ms | 186.05 ms | **1.47×** |
| Live force step, 50k nodes and 100k edges | 23.03 ms | 11.62 ms | **1.98×** |
| Software redraw at 8×, 10k nodes and 30k edges | 13.40 ms | 7.67 ms | **1.75×** |
| Starweave generation, 1.75M nodes, before upload | 285.16 ms | 20.34 ms | **14.02×** |
| Starweave pick, 1.75M nodes | 11.35 ms | 2.00 ms | **5.68×** |
| Starweave frame with links at 1×, batched | 19.45 ms | 17.23 ms | **1.13×** |

Results are local medians from Edge 159 and Node 22. An independent 1,000-step audit with per-node work counters measured 0.3119 ms/step for Grid32 and 0.4322 ms/step for Grid256. Median final sampled repulsion error went from 1.998% to 1.940% for Grid32 and from 0.406% to 0.426% for Grid256. Drawing, layout and graph generation have separate timings.

[Paired results, raw samples and reproduction commands](benchmarks/compare/README.md) · [Original Grid and Barnes–Hut study in Edge 158](benchmarks/gpu-grid/README.md)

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
python3 benchmarks/compare/analyze.py
cd benchmarks/gpu-grid
python3 analyze.py
```

Edit the [source modules](assets/) and rebuild the checked-in bundle. To modify the C kernels, run `sh assets/raster/build.sh` and `sh assets/raster/build-force.sh` with a wasm32-capable Clang and wasm-ld before rebuilding. The tests use @napi-rs/canvas. The demo uses no external packages.

Tenra grew out of [Tenra.jl](https://github.com/HarryLuUMN/tenra.jl) (formerly LargeGraphs.jl) and its [WebGPU layout experiment](https://github.com/HarryLuUMN/tenra.jl/tree/83424d457132a123d75df51b0b234f3fab070cbe/benchmarks/gpu-grid). The archived trials come from that experiment. The standalone API and demo are new to Tenra.

## 100 million nodes

[Download tree.html](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/examples/tree.html) and open the saved file in a WebGPU browser. The page runs locally with all code embedded. Drag to repel nodes, Shift-drag to pan, use the wheel to zoom, double-click to restore the camera and press Space to pause or resume continuous updates. Input can still advance a step when paused. The 1200 × 800 canvas scales to fit.

This experimental solver uses the binary tree in [minimal.html](examples/minimal.html) with `N = 100_000_000` and `M = N - 1`. There are 99,999,999 parent-child springs. Each step visits the whole tree and draws the current positions while computing the next ones. Pixel brightness encodes node density. All links are projected by default. The hardware needs WebGPU, two 800 MB position buffers and additional working memory. For arbitrary undirected edge lists, use the separate [network API](#general-networks-with-100-million-vertices).

For a custom page, load [tenra.js](tenra.js) and [assets/tree.js](assets/tree.js) in that order, then call `const view = await Tenra.mountTree(container, 100_000_000)`. Give the container a size and call `view.close()` to release the device. [Measurements and methodology](benchmarks/tree/README.md) · [Notebook](examples/Tree.ipynb)

## General networks with 100 million vertices

[Download network.html](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/network.html) for the offline WebGPU demo. Set N at the top of the file. The default hubs example builds 200 million explicit links. Both views use the full network's GPU positions, standard random initialization and standard force parameters. The viewer runs 64 layout steps during loading and opens paused.

- **局部** shows up to 64 connected vertices as black circles. Gray segments show the distinct connections between those vertices. Click **换一组** to inspect another of the eight samples.
- **看全图** switches to the density image of the entire network. Click **看局部** to return. Changing views preserves the layout.
- **开始模拟** or Space resumes the full simulation. Press Space again to pause. Drag to pan when paused or apply repulsion while running. Shift-drag always pans. Scroll to zoom. Choose **居中** to fit the current view.

Choose `random` for unrelated endpoints or `community` for a connected network with ring and shortcut edges. On the M4 Pro, preparing the random case took between 23 seconds and nearly three minutes across two trials.

To load a local undirected multigraph, set graph to 'file' and N to the vertex count. Press O or drop a binary edge file. Use zero-based, little-endian Uint32 pairs with no header. Every edge contributes two incidences, with loops counted twice. Set N explicitly to include isolates. In Python, `numpy.asarray(pairs, dtype='<u4').tofile('edges.bin')` writes an array of endpoint pairs in this format. Data stays in the browser.

On an M4 Pro at 1200 × 800, the previous monochrome overview averaged 38.01 simulation and draw updates/s on the connected synthetic graph with 200M edges. The random graph with 100M edges averaged 34.57 updates/s and showed more variable frame times. Both use the general `Tenra.networkGPU(canvas, vertexCount, edges)` API.

The overview draws every in-view node and samples up to 32,768 links for display. Pass `{monochrome:true, opacity:0.16}` as the fourth argument to use this rendering style on your own data. The general solver integrates all edges and estimates long-range repulsion from up to 4,096 sources. Throughput depends on edge count, degree distribution and memory locality. [Evidence and API](benchmarks/network/README.md) · [Notebook](examples/Network.ipynb)
