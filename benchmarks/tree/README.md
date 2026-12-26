# Tenra · 100 million nodes on Apple M4 Pro

[Recorded data](results/) · [All benchmarks](../README.md)

[Demo](https://github.com/HarryLuUMN/tenra-gallery/blob/main/examples/tree.html) · [Full-edge data](results/full.json) · [Level-of-detail data](results/lod.json) · [Verify](verify.py) · [Browser harness](run.html)

**Tested revision [cd584d4](https://github.com/HarryLuUMN/tenra/commit/cd584d488d4f95c3ab3501ee3fe7bdd04bdd7921)** on a 24 GiB Apple M4 Pro, Edge 159, Apple Metal 3, WebGPU, 1200 × 800 backing pixels, using localhost. The original [c232e07](https://github.com/HarryLuUMN/tenra/commit/c232e07) demo rejects this workload, so no speedup ratio applies. This tests the original implicit binary tree, 100,000,000 nodes and 99,999,999 edges. Extending these rates to arbitrary networks or a global repulsion solver requires new tests.

## Results

The initial target was 30 full integration and redraw steps per second. All nine full-edge windows cleared it. Each update submits one GPU iteration with one canvas draw. Rates include waiting for the final GPU work to complete. Intervals below use browser arrival times of GPU completion callbacks. Browser scheduling contributes to the tails. Physical display scanout was not measured.

| Edges | Scene | Updates/s by round | Median | p50 ms | p95 ms | Max ms | Over 33⅓ ms |
|---|---|---|---:|---:|---:|---:|---:|
| Full | overview | 46.54, 55.06, 51.27 | 51.27 | 17.9 | 26.5 | 179.9 | 19/717 |
| Full | camera | 61.09, 62.52, 51.14 | 61.09 | 16.6 | 21.3 | 43.5 | 3/717 |
| Full | force | 59.90, 55.61, 48.98 | 55.61 | 17.4 | 24.0 | 80.6 | 9/717 |
| LOD | overview | 55.77, 53.16, 55.32 | 55.32 | 17.7 | 21.1 | 84.6 | 2/717 |
| LOD | camera | 54.95, 54.97, 53.22 | 54.95 | 17.9 | 21.3 | 108.9 | 5/717 |
| LOD | force | 46.32, 55.28, 55.06 | 55.06 | 18.6 | 23.6 | 73.3 | 1/717 |

Full across measured windows averaged 54.16 updates/s. Completion p95 was 23.1 ms with 31/2151 intervals above 33⅓ ms.

LOD across measured windows averaged 53.62 updates/s. Completion p95 was 22.6 ms with 8/2151 intervals above 33⅓ ms.

## Protocol

- Run each mode once, full edges first. Within each run rotate scene order over three rounds. Each window has 20 untimed warm-ups and 240 measured steps. Total measured steps across both modes are 4,320. Trials share a running simulation within a mode. Do not treat the individual frames as independent replicates.
- The overview holds the camera still. Camera motion pans and zooms to 2× then back. The force scene injects a moving radial brush through the same uniforms as a pointer drag. Spontaneous motion follows damped springs and sibling repulsion. There is no periodic driving force in the demo.
- One requestAnimationFrame per update, waiting for the prior GPU work before submitting. Arrays store millisecond offsets from start for browser frame stamps (raf), submissions (times), and observed queue completions (completed). The first stamp can precede the timing origin. The table pools 239 consecutive completion intervals per trial and uses nearest-rank p95. Setup, audit and shader compilation are outside timed windows. Full-mode initialization through GPU seeding took 569.2 ms once.
- Before timing and after each window, restore full view and advance one untimed step. Read back all 960,000 density bins and sum their node contributions. A second GPU kernel scans both float32 buffers for finite coordinates within ±1,000,000 and counts any change in either coordinate. All 10 checks per mode returned exactly 100,000,000 deposits and valid coordinate pairs. The final adjacent-step check found 98,307,392 moved nodes. A change can be subpixel. Pixel, motion and position sample checks agree between modes.
- In full mode each link is projected. Coincident subpixel endpoints share pixels, and longer segments contribute interior pixels. LOD keeps all spring calculations but limits drawn branches. Full vs LOD differences are small compared with run variation. The modes ran sequentially with uncontrolled background activity. The 179.9 ms full-mode outlier is retained.

To reproduce, serve the checkout and open [full](http://127.0.0.1:8000/benchmarks/tree/run.html?frames=240&runs=3) or [LOD](http://127.0.0.1:8000/benchmarks/tree/run.html?frames=240&runs=3&lod) with the tab visible. Save the JSON from each page. Run `python3 benchmarks/tree/verify.py` to validate the archived data and regenerate the table.

## Development checkpoints

The following short trials guided development. They used different scheduling and warm-up conditions, so keep them separate from the results above.

### WebGPU binary tree

Tenra.treeGPU(canvas, N) runs the heap-indexed tree from minimal.html when M = N − 1. Load tenra.js then assets/tree.js. Use a WebGPU browser, with a secure context or localhost. The working limit is 100 million nodes and the adapter must expose at least 8N bytes per storage buffer. Use await tree.done() before inspecting a batch and tree.destroy() when finished.

Every step evaluates the parent and both children if present, plus a short-range sibling repulsion. It uses damped Verlet integration and level-dependent spring lengths. GPU seeding follows the tree paths. Each of the two state buffers stores two float32 coordinates per node. The full simulation is specialized to this topology. It does not perform Grid32 global repulsion or solve arbitrary edge lists.

The density pass bins each in-view updated vertex into one integer pixel. At overview, 32,768 upper tree edges are drawn as individual lines. All N − 1 links participate in physics. The camera selects more lines on zoom. Coverage checks sum the actual density buffer and compare old and new position samples outside the timed window.

### Initial check

The c232e07 minimal demo rejects this input before allocation. The first working implementation is tracked alongside smoke.json on Apple M4 Pro (24 GiB), Edge 159. This short functional check at 1200 × 800 includes the final GPU queue drain, with 10 warm-up frames per case. It measures application throughput, not display scanout. The first development view clipped 35,689 nodes before rotating the initial branching direction to fit landscape. Only exact full-view counts pass.

From the repository root, serve with `python3 -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000/benchmarks/tree/run.html`. For a longer run append `?frames=240&runs=3`.

### Full edge raster

The default now also tests every projected parent-child segment. The two endpoints are already plotted as nodes. A second compute pass fills the interior pixels along the dominant axis, clipping to the viewport. A link shorter than a pixel typically has no separate interior. The interior count includes overlapping writes and is separate from node mass. Use `{fullEdges:false}` or the harness query `?lod` for the earlier upper-level line mode. See edges.json for the full-edge smoke run on the same device and workload as siblings.json.

### Fused update

The fused variant (fused.json) eliminates the second compute pass. It draws nodes and links from the same input snapshot while writing the next snapshot. The first displayed frame is the initial condition, then each camera frame displays the previous completed iteration. Sampled positions are from the freshly computed iteration. The separate-pass comparison at 1a1811b draws the newly computed iteration instead.
