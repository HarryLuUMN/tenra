# WebGPU binary tree

Tenra.treeGPU(canvas, N) runs the heap-indexed tree from minimal.html when M = N − 1. Load tenra.js then assets/tree.js. Use a WebGPU browser, with a secure context or localhost. The working limit is 100 million nodes and the adapter must expose at least 8N bytes per storage buffer. Use await tree.done() before inspecting a batch and tree.destroy() when finished.

Every step evaluates the parent and both children if present, plus a short-range sibling repulsion. It uses damped Verlet integration and level-dependent spring lengths. GPU seeding follows the tree paths. Each of the two state buffers stores two float32 coordinates per node. The full simulation is specialized to this topology. It does not perform Grid32 global repulsion or solve arbitrary edge lists.

The density pass bins each in-view updated vertex into one integer pixel. At overview, 32,768 upper tree edges are drawn as individual lines. All N − 1 links participate in physics. The camera selects more lines on zoom. Coverage checks sum the actual density buffer and compare old and new position samples outside the timed window.

## Initial check

The c232e07 minimal demo rejects this input before allocation. The first working implementation is tracked alongside smoke.json on Apple M4 Pro (24 GiB), Edge 159. This short functional check at 1200 × 800 includes the final GPU queue drain, with 10 warm-up frames per case. It measures application throughput, not display scanout. The first development view clipped 35,689 nodes before rotating the initial branching direction to fit landscape. Only exact full-view counts pass.

From the repository root, serve with `python3 -m http.server 8000 --bind 127.0.0.1` and visit `http://127.0.0.1:8000/benchmarks/tree/run.html`. For a longer run append `?frames=240&runs=3`.

## Full edge raster

The default now also tests every projected parent-child segment. The two endpoints are already plotted as nodes. A second compute pass fills the interior pixels along the dominant axis, clipping to the viewport. A link shorter than a pixel typically has no separate interior. The interior count includes overlapping writes and is separate from node mass. Use `{fullEdges:false}` or the harness query `?lod` for the earlier upper-level line mode. See edges.json for the full-edge smoke run on the same device and workload as siblings.json.

## Fused update

The fused variant (fused.json) eliminates the second compute pass. It draws nodes and links from the same input snapshot while writing the next snapshot. The first displayed frame is the initial condition, then each camera frame displays the previous completed iteration. Sampled positions are from the freshly computed iteration. The separate-pass comparison at 1a1811b draws the newly computed iteration instead.
