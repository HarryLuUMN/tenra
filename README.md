<p align="center">
  <img src="docs/tenra.webp" width="100%" alt="天羅 · Tenra — a star weaver draws a network of constellations">
</p>

<h1 align="center">天羅 · Tenra</h1>

<p align="center">
  Interactive network visualization and force-directed layout in the browser.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/tenra">npm</a> &nbsp;·&nbsp;
  <a href="https://harryluumn.github.io/tenra/"><strong>Documentation</strong></a> &nbsp;·&nbsp;
  <a href="https://raw.githubusercontent.com/HarryLuUMN/tenra-gallery/main/Tenra-Starter.zip">Download starter</a> &nbsp;·&nbsp;
  <a href="https://raw.githubusercontent.com/HarryLuUMN/tenra-gallery/main/network.html">100M demo</a> &nbsp;·&nbsp;
  <a href="https://github.com/HarryLuUMN/tenra-gallery">Gallery</a> &nbsp;·&nbsp;
  <a href="https://harryluumn.github.io/tenra/#methods">API</a> &nbsp;·&nbsp;
  <a href="benchmarks/">Benchmarks</a> &nbsp;·&nbsp;
  <a href="LICENSE">MIT</a>
</p>

Tenra is a JavaScript library for exploring graphs in the browser. Drag individual nodes, compute a force-directed layout for another renderer, or explore a large network as a density map. The largest [recorded WebGPU run](benchmarks/network/#200m-navigation) processed **200 million nodes and 400 million undirected edges** on a 24 GiB Apple M4 Pro.

## Install

```sh
npm install tenra
```

The core has no runtime dependencies. Use ESM or CommonJS with TypeScript declarations, or download the [standalone browser script](https://harryluumn.github.io/tenra/tenra.js).

## Create an interactive graph

Give the host element a visible size, for example `<div id="graph" style="height:420px"></div>`. In a bundled browser application, run this after the host mounts.

```js
import { createGraph } from 'tenra'

const graph = createGraph('#graph', {
  nodes: [{id: 'Ada'}, {id: 'Bea'}, {id: 'Cy'}],
  edges: [{source: 'Ada', target: 'Bea'}, {source: 'Bea', target: 'Cy'}],
  layout: {type: 'force', continuous: false},
  style: {labels: true}
})
await graph.ready
graph.on('nodeClick', ({id}) => console.log(id))
await graph.step(12)
```

Drag a node to resume the layout. Call `graph.destroy()` when the host unmounts. Server imports are safe. Mount the viewer on the client.

[Data formats](https://harryluumn.github.io/tenra/#data) · [Events and plugins](https://harryluumn.github.io/tenra/#events) · [React and Vue](https://harryluumn.github.io/tenra/#frameworks) · [Renderer limits](https://harryluumn.github.io/tenra/#limits)

## Choosing an engine

| Goal | API | How it works |
|---|---|---|
| Inspect nodes and edges | `createGraph` | Use Canvas 2D, WebGL2 or the WebAssembly rasterizer for individual nodes. The C force solver uses WebAssembly SIMD when available. |
| Compute coordinates for another view | `layoutGPU` or `createLayoutGPU` | WebGPU compute shaders written in WGSL estimate repulsion on a multilevel grid. Reuse a session for repeated layout steps. |
| Explore a large network | `networkGPU` | Keep positions and adjacency on the GPU. Switch between a density overview and sampled neighborhoods. |

With automatic settings, `createGraph` selects the WebGPU network view at one million nodes. That view supports pan and zoom but omits individual node picking, labels and arrowheads. See the [API guide](docs/api.md) for input formats and renderer options.

## Plain HTML

Extract [Tenra-Starter.zip](https://raw.githubusercontent.com/HarryLuUMN/tenra-gallery/main/Tenra-Starter.zip) and open `quickstart.html`. Edit the node and edge arrays to try your own data. The starter works offline.

For an existing page, put [tenra.js](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/tenra.js) beside your HTML file. The script includes the WebAssembly kernels.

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

Each node has an `x, y` pair. Each edge connects two zero-based node indices. Drag a node to start the simulation.

<img src="docs/network.webp" width="100%" alt="Seven connected clusters rendered in indigo, blue, teal and orange">

<p align="center"><sub>903 nodes · 1,542 edges · Synthetic network rendered by Tenra’s WebAssembly rasterizer</sub></p>

## Examples

[Download Tenra Gallery](https://github.com/HarryLuUMN/tenra-gallery/archive/refs/heads/main.zip), extract it and open `index.html`. Choose from seven demos, including the interactive network, the 100M-node WebGPU viewer and the Starweave library comparison. The gallery also includes four Jupyter notebooks.

[Gallery](https://github.com/HarryLuUMN/tenra-gallery) · [Controls and data formats](https://github.com/HarryLuUMN/tenra-gallery/tree/main/examples) · [Library comparison](https://github.com/HarryLuUMN/tenra-gallery/tree/main/comparison)

## Performance

### Large networks

On an Apple M4 Pro with 24 GiB of unified memory, we measured pan and zoom on synthetic networks in Edge 159 at 1200 × 800. Each layout step processed every edge. The overview counted all visible nodes into a density image and drew 32,768 sampled edges.

| Nodes | Undirected edges | During pan and zoom | GPU completions/s | p95 interval |
|---:|---:|---|---:|---:|
| 100M | 200M | Update layout and redraw | 39.94 | 27.4 ms |
| 200M | 400M | Update layout and redraw | 17.43 | 65.4 ms |
| 200M | 400M | Redraw with positions fixed | 83.95 | 13.2 ms |

Above 100M nodes, the continuous viewer holds positions fixed as you pan or zoom and resumes layout 100 ms after the last input. These rates measure GPU work completion, not display refresh. In two separate viewer trials, the first camera redraw took 121–150 ms after input.

The 200M run took 15.18 seconds to initialize and required a 3.2 GB storage binding. Generation and indexing blocked the page during setup. Check your device limits before trying the [benchmark](benchmarks/network/#200m-navigation). The [downloadable demo](https://raw.githubusercontent.com/HarryLuUMN/tenra-gallery/main/network.html) starts at 100M nodes.

### Force-directed layout

In [paired tests against an earlier Tenra version](benchmarks/compare/), the WebGPU Grid32 solver cut a 300-step layout of 94,893 nodes from 205.50 to 127.65 ms. On a separate 50,000-node graph, Morton ordering and SIMD reduced a WebAssembly force step from 23.03 to 11.62 ms.

[Results by workload](benchmarks/) · [Optimization history in Chinese](benchmarks/optimization-history.md)

## Development

Edit [source modules](assets/) and run `npm run build` to refresh [tenra.js](tenra.js). The [development guide](docs/development.md) maps each output to its source and explains how to run the tests.

Tenra grew out of [Tenra.jl](https://github.com/HarryLuUMN/tenra.jl), formerly LargeGraphs.jl.
