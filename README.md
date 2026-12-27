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

On an M4 Pro, the [100M-node study](benchmarks/network/) used a synthetic network with 200M undirected edges. Both views updated the complete layout. The neighborhood view drew 64 nodes and 70 links. The overview counted every visible node into a density image and drew 32,768 sampled links. The report lists startup time, completed updates per second and frame intervals for each run.

[Results by workload](benchmarks/) · [Optimization history in Chinese](benchmarks/optimization-history.md)

## Development

Edit [source modules](assets/) and run `npm run build` to refresh [tenra.js](tenra.js). The [development guide](docs/development.md) maps each output to its source and explains how to run the tests.

Tenra grew out of [Tenra.jl](https://github.com/HarryLuUMN/tenra.jl), formerly LargeGraphs.jl.
