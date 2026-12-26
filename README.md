<p align="center">
  <img src="docs/tenra.webp" width="100%" alt="天羅 · Tenra — a star weaver draws a network of constellations">
</p>

<h1 align="center">天羅 · Tenra</h1>

<p align="center">
  Interactive network visualization and force-directed layout in the browser.
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/HarryLuUMN/tenra/main/Tenra-Starter.zip"><strong>Download starter</strong></a> &nbsp;·&nbsp;
  <a href="https://raw.githubusercontent.com/HarryLuUMN/tenra/main/network.html">100M demo</a> &nbsp;·&nbsp;
  <a href="examples/">Examples</a> &nbsp;·&nbsp;
  <a href="docs/api.md">API</a> &nbsp;·&nbsp;
  <a href="benchmarks/">Benchmarks</a> &nbsp;·&nbsp;
  <a href="LICENSE">MIT</a>
</p>

## Quick start

Extract [Tenra-Starter.zip](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/Tenra-Starter.zip) and open `quickstart.html`. Edit the node and edge arrays to try your own data. The starter works offline.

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

## Choose a demo

| Goal | Open | What to expect |
| --- | --- | --- |
| Learn the controls | [index.html](index.html) | Switch between 480, 5,000 and 50,000 nodes in a checkout. |
| Explore a large network | [network.html](network.html) | Inspect connected neighborhoods or the density of the entire graph with WebGPU. |
| Adjust the graph size | [minimal.html](examples/minimal.html) | Edit `N` and `M` at the top of one standalone file. |
| Explore Starweave | [starweave.html](examples/starweave.html) | A separate WebGL 2 showcase with a designed layout. |
| Compare libraries | [Comparison gallery](benchmarks/galaxy/) | View matched inputs, live renderers and archived images. |

[All examples and controls](examples/) · [Load an edge list](examples/README.md#general-networks-with-100-million-vertices) · [Browser API](docs/api.md)

## Performance

On an M4 Pro, the [100M-node study](benchmarks/network/) used a synthetic network with 200M undirected edges. Both views updated the complete layout. The neighborhood view drew 64 nodes and 70 links. The overview counted every visible node into a density image and drew 32,768 sampled links. The report lists startup time, completed updates per second and frame intervals for each run.

[Results by workload](benchmarks/) · [Optimization history in Chinese](benchmarks/optimization-history.md)

## Development

Edit [source modules](assets/) and [demo templates](assets/templates/). Run `npm run build` to refresh the checked-in files. The [development guide](docs/development.md) maps each output to its source and explains how to run the tests.

Tenra grew out of [Tenra.jl](https://github.com/HarryLuUMN/tenra.jl), formerly LargeGraphs.jl.
