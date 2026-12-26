# Starweave gallery

[Recorded data](results/) · [All benchmarks](../README.md)

Open [Starweave-Gallery.html](Starweave-Gallery.html) locally in Edge or Chrome. Select a ▶ card to run the embedded library or a ◫ card for image navigation. Drag to pan, wheel to zoom and double click to reset. Arrow keys switch implementations. The split view uses saved frames. Tenra supports Shift-drag picking. The menu includes separate 10K and 100K d3-force scenes. Simulation controls use backend-specific settings and the update counter is not a GPU benchmark. The saved PNGs remain available on machines without WebGPU.

The gallery uses one initial frame at 1200 × 800. The generator in ../../assets/templates/starweave.html supplies coordinates and endpoints for each size. Small cases are regenerated. NetV requires merging reciprocal edges. The backends differ in opacity, antialiasing, point radii, color support and camera fitting. Visual comparisons describe these implementations and settings. Timing samples include readback. See [measurements.json](results/measurements.json) for the raw frame durations in milliseconds. A missing measurement indicates no recorded sample.

## Build notes

The experiment scripts target the original local benchmark checkout. B points to LargeGraphs.jl/benchmarks, S to the installed system benchmark directory, and NODE_PATH includes the benchmark node_modules. Run the gallery scripts from [runner/](runner/). From the repository root, use `cd benchmarks/galaxy/runner`. The scratch directory is /tmp/swbench.

- fixture.cjs /tmp/swbench runs under Node to create binary inputs in public/inputs. prepare.cjs adapts the benchmark scripts. The browser tests also use lightgraph.js, network.js, d3.js and d3v4.js from the benchmark environment.
- cpu.py, plot.R and makie.jl handle Python, R and Julia renderers. wrappers.py builds Python widget pages. serve.py serves the local trial.html runner. Its /next route consumes a whitespace-separated queue of library-size names. Check browser failures manually and record them in `../results/issues.json`.
- python3 gallery.py combines shots, timing data and live bundles. node overview.cjs 345 ../Starweave-Overview.png uses @napi-rs/canvas to tile the results. The existing HTML can supply the embedded bundles for an offline rebuild without the experiment environment.

## Motion

The default filter shows the 13 live browser renderers. The 10,000-node switch cycles through the same seeded input, with reciprocal edges merged for NetV. Larger cards retain their measured input sizes. In static mode, a button explicitly switches to another engine and never attributes its animation to the screenshot backend.

The gallery starts in end-to-end mode. Tenra uses a persistent Grid32 WebGPU session with Starweave's starting positions and one Fruchterman–Reingold step per redraw. It reads back each step and updates WebGL2 geometry. No startup pulse, forced wind or camera animation is injected. The solver cools over time. If WebGPU initialization fails, the UI identifies the WASM fallback. Tenra's WASM path uses the project's SIMD-enabled force solver, with scalar fallback. They use different models, so per-step timings measure UI workloads and do not compare convergence to equal layout quality.

Cosmos.gl, vis-network, LargeGraphs, lightgraph, networkD3 and D3 at up to 100K nodes use their associated simulation integrations. Other live renderers use external WASM and are labeled accordingly. The separate standalone Starweave page uses a different local GPU spring model.

Select 统一布局 for the matched renderer comparison using the same WASM solver. The solver receives the full edge list even for NetV. Each step applies weighted springs (target length 12), repulsion (strength 4000/n), centering and velocity damping. Positions are scaled by 355 before integration. Play and pause preserve the cooling schedule. The single-step control advances one iteration. Switches between renderers rebuild from the seed. The optional backend-specific layout is separate. Tenra's optional GPU simulation uses springs with a fixed natural length and an anchor. Neither mode includes wind or an automatic opening pulse.

Run python3 motion-check.py after building the gallery. Open /tmp/swbench/QA.html in Edge. For each size it compares the full initial XY and endpoint arrays, then all input coordinates supplied to renderers on steps 1–3. It also checks for visible canvas changes or an SVG node transform change. Append #rest for Tenra playback checks at 1.75M and 10K, or #big for heavier cases. A match does not imply identical camera transforms, pixels or frame rates. Archived screenshot timings predate the shared layout.

## End-to-end timing

From `benchmarks/galaxy/runner` run python3 timing-check.py after gallery generation. Open /tmp/swbench/timing.html and repeat with ?run=2#reverse. Each path loads once at each size, warms up for one step and measures 15 updates at 10K and 100K, five at 1.75M. Each sample measures one step, coordinate transfer, WebGL drawing with links at 1200 by 800, and a one-pixel read for synchronization. It excludes session setup, validation and browser presentation. The measurements are exploratory and hardware specific. Old static screenshot metrics remain separate.
