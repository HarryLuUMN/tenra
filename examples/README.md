# Examples

[Tenra](../README.md) · [Browser API](../docs/api.md) · [Benchmark gallery](../benchmarks/galaxy/)

For a local checkout, open the HTML files directly. If the browser requires localhost, run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root and open [the demo](http://127.0.0.1:8000/).

| Example | How to run |
| --- | --- |
| [Quick start](quickstart.html) | Open in the checkout with `../tenra.js`, or extract the [starter ZIP](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/Tenra-Starter.zip) and open its copy. |
| [Minimal](minimal.html) | [Save the standalone HTML](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/examples/minimal.html) and set `N` and `M`. Above 8,388,480 nodes this example supports a binary tree with `M = N - 1`. |
| [General network](../network.html) | [Controls and custom input](#general-networks-with-100-million-vertices) · [Network.ipynb](Network.ipynb) |
| [Binary tree](tree.html) | [Tree controls](#binary-tree) · [Tree.ipynb](Tree.ipynb) |
| [Starweave](starweave.html) | [Save the standalone HTML](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/examples/starweave.html) · [Controls](#starweave) |

Run either notebook from the root or `examples/` with Python and IPython. Each writes a local HTML preview beside the notebook. The GPU work runs in the browser.

## Interactive demo

Extract the [ZIP archive](https://github.com/HarryLuUMN/tenra/archive/refs/heads/main.zip) and open [index.html](../index.html) in a desktop browser. Start with 480 nodes or switch to 5,000 or 50,000. Everything runs locally.

| To explore the graph | Action |
| --- | --- |
| Move a node and watch its neighbors respond | Drag the node |
| Navigate the network | Drag the background to pan and scroll to zoom |
| Restart the live simulation | Choose **Run forces** |
| Compute a fresh layout from the edges | Choose **WebGPU layout** |

## General networks with 100 million vertices

[Download network.html](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/network.html) for the offline WebGPU demo. Set `N` at the top of the file. The default hubs example builds 200 million explicit links. Both views use the full network's GPU positions, standard random initialization and standard force parameters. The viewer runs 64 layout steps during loading and opens paused.

- **局部** shows up to 64 connected vertices as black circles. Gray segments show the distinct connections between those vertices. Click **换一组** to inspect another of the eight samples.
- **看全图** switches to the density image of the entire network. Click **看局部** to return. Changing views preserves the layout.
- **开始模拟** or Space resumes the full simulation. Press Space again to pause. Drag to pan when paused or apply repulsion while running. Shift-drag always pans. Scroll to zoom. Choose **居中** to fit the current view.

Set `graph` to `random` for unrelated endpoints or `community` for a connected network with ring and shortcut edges. On the M4 Pro, preparing the random case took between 23 seconds and nearly three minutes across two trials.

To load a local undirected multigraph, set `graph` to `file` and `N` to the vertex count. Press **O** or drop a binary edge file. Use zero-based, little-endian Uint32 pairs with no header. Every edge contributes two incidences, with loops counted twice. Set N explicitly to include isolates. In Python, `numpy.asarray(pairs, dtype='<u4').tofile('edges.bin')` writes an array of endpoint pairs in this format. Data stays in the browser.

[How the two views work](../benchmarks/network/) · [JavaScript API](../docs/api.md#large-networks)

## Binary tree

[Download tree.html](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/examples/tree.html) and open the saved file in a WebGPU browser. The page runs locally with all code embedded. Drag to repel nodes, Shift-drag to pan, use the wheel to zoom, double-click to restore the camera and press Space to pause or resume continuous updates. Input can still advance a step when paused. The 1200 × 800 canvas scales to fit.

This experimental solver uses the binary tree in [minimal.html](minimal.html) with `N = 100_000_000` and `M = N - 1`. There are 99,999,999 parent-child springs. Each step visits the whole tree and draws the current positions while computing the next ones. Pixel brightness encodes node density. All links are projected by default. The hardware needs WebGPU, two 800 MB position buffers and additional working memory. For arbitrary undirected edge lists, use the separate [network API](#general-networks-with-100-million-vertices).

For a custom page, load [tenra.js](../tenra.js) and [assets/tree.js](../assets/tree.js) in that order, then call `const view = await Tenra.mountTree(container, 100_000_000)`. Give the container a size and call `view.close()` to release the device. [Measurements and methodology](../benchmarks/tree/README.md) · [Notebook](Tree.ipynb)

## Starweave

[Download the comparison gallery](https://raw.githubusercontent.com/HarryLuUMN/tenra/main/benchmarks/galaxy/Starweave-Gallery.html) and open the saved HTML in Edge or Chrome. Use the shared WASM layout to compare renderers or the end-to-end mode to compare live systems. [Gallery controls and measurements](../benchmarks/galaxy/README.md)

Open [starweave.html](starweave.html) from a checkout or save the raw HTML locally. The single file includes the renderer and a seeded synthetic network. It runs offline with WebGL 2 and floating-point color targets.

Choose **Pulse** to send a wave through seven spiral communities. Drag a star to pull on its neighbors, hold Shift while dragging to pan, or scroll to zoom. Select a constellation name to fly in. **Orbit** starts a camera tour.

Each node has two outgoing links. A GPU pass integrates damped springs, a restoring force toward the spiral layout and pointer forces. Every active step updates all nodes and springs. Zooming past a community skips its offscreen stars and internal lines while keeping its links to other communities. An HDR pass keeps dense regions colored. This scene uses a designed starting layout, separate from the WebGPU layout benchmark below.

**Find limit** sweeps preset sizes up to four million nodes with motion, links, pan and zoom enabled. It chooses the largest tested tier averaging at least 55 FPS with a 95th percentile frame interval of at most 22 ms. Each tier runs for 3.2 seconds including 0.6 seconds of warmup. Timing uses browser animation callbacks and excludes graph construction and the final GPU state check. Keep the window visible. Results vary with device, window size and refresh rate.

The default is **1,750,000 nodes and 3,500,000 links**. At 1788 × 1101 on an Apple M4 Pro in Edge 159, this tier averaged 65.8 and 68.7 FPS in two short sweeps. Its p95 frame interval was 25.0 and 17.6 ms respectively. The 1.5M tier passed both times. The 2M tier exceeded 22 ms in both runs. [Inspect all five tiers](../benchmarks/compare/README.md#live-browser-sweep) or open `examples/starweave.html#bench=1500000` to try it locally.
