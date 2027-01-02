# Tenra · explicit graph results

[Recorded data](results/) · [All benchmarks](../README.md)

[Standalone viewer](https://github.com/HarryLuUMN/tenra-gallery/blob/main/network.html) · [Single-frame queue results](results/formal.json) · [Two-frame queue results](results/pacing.json) · [Recompute](verify.py) · [Harness](run.html)

**Apple M4 Pro, 24 GiB, Edge 159, WebGPU Metal 3, 1200 × 800.** The older tree implementation at b11493e derives parents and children from IDs. Here, three configurations cover two explicit undirected edge lists. All link incidences enter each spring step. Physical display refresh is not measured.

## 200M navigation

[Raw samples](results/scale.json) · [Loading revision](https://github.com/HarryLuUMN/tenra/commit/35b2372) · [Navigation revision](https://github.com/HarryLuUMN/tenra/commit/33258be)

On the same M4 Pro setup, run `run.html?kind=hubs&demo&frames=120&runs=3&n=200000000` and repeat with n=100000000. Add `&navigate` for camera-only measurements. Each window starts with 20 simulation steps. The camera-only windows then hold positions for 120 redraws. Each audit advances one step. The two sizes use seed 42, two undirected edges per vertex, full density and 32,768 sampled lines. Run `python3 verify.py` to recompute the tables.

| Workload | Pooled completions/s | p95 gap (ms) | Max gap (ms) |
|---|---:|---:|---:|
| 100M camera with layout | 39.94 | 27.4 | 138.9 |
| 200M camera with layout | 17.43 | 65.4 | 70.2 |
| 200M camera with fixed positions | 83.95 | 13.2 | 39.3 |

The 200M setup took 15.18 s including 6.29 s for generation and 5.00 s for indexing. These two operations block the page for this input. All ten full-run audits counted 200M vertices and 800M adjacency entries. Full layout across all scenes averaged 18.86 updates/s.

Two additional viewer trials used a 1200 × 800 continuous force graph with the same input. After 1.5 s, dispatch 180 synthetic wheel events (alternate direction every eight events) and pan by (sin(i), cos(i)) at requested 16 ms intervals. Record performance.now() for inputs, redrawFrame completion callbacks and tick events, allowing 700 ms for recovery. The first run overlapped package checks. The second ran separately. The first camera completion followed the first input by 150.3 and 120.6 ms respectively. Redraw rates between first and last callbacks were 72.58 and 81.61/s, with 13 ms p95 gaps and maxima of 543.7 and 167.2 ms. The first subsequent simulation tick arrived 113.1 and 116.5 ms after the last input. These short tests include stalls and do not measure physical presentation or guarantee smooth motion.

## Neighborhood inspection

[Viewer](https://github.com/HarryLuUMN/tenra-gallery/blob/main/network.html) · [Raw timings](results/detail.json) · [Rendering revision](https://github.com/HarryLuUMN/tenra/commit/0e1031c)

The viewer runs 64 steps during loading and opens paused on one of eight connected samples. Each comes from a breadth-first traversal of the actual adjacency, adding up to three unseen neighbors per vertex until reaching 64 vertices or exhausting that component. The roots are endpoints of evenly spaced sampled links. These neighborhoods illustrate local structure. They need not represent the degree distribution of the graph. All distinct internal non-loop pairs are drawn once. Overlapping vertices can still coincide. Parallel edges and loops remain in the full solver.

```js
const view = await Tenra.networkGPU(canvas, n, edges, {monochrome:true, neighborhoods:8})
for (let i=0; i<64; i++) await view.step()
view.select(0)
await view.fit()
view.redraw()
```

Use `view.select(null)` followed by `await view.fit()` and `view.redraw()` for the full density overview. These operations preserve the state. The viewer can resume with `await view.frame()` on animation callbacks. The real-time layout still processes the full graph while the detail view draws just the chosen vertices and links. The camera stays fixed until manually adjusted. Use **居中** to refit if nodes move out of view.

### Full simulation with local drawing

Run `http://127.0.0.1:8000/benchmarks/network/run.html?kind=hubs&detail&frames=120&runs=3` using the server instructions below. The first sample at vertex 6,251,525 has 64 vertices and 70 distinct internal links. Each scene uses the existing benchmark's camera and timing sequence from the first step for comparison. The interactive page fits the camera to the sample after 64 steps. The harness keeps the original world framing and uses the scene label `overview` for a fixed camera. Every timed scene here draws the local sample.

| Graph | Scene | Median updates/s | Pooled updates/s | Min window | p95 ms | Max ms |
|---|---|---:|---:|---:|---:|---:|
| local | overview | 38.43 | 38.63 | 38.08 | 32.1 | 80.4 |
| local | camera | 35.01 | 34.59 | 32.27 | 38.5 | 210.8 |
| local | force | 38.62 | 36.59 | 32.79 | 36.6 | 124.5 |
| local | all | 38.08 | 36.53 | 32.27 | 36.3 | 210.8 |

All ten coverage audits matched the archived full-network hubs run. They count all 100M nodes in the offscreen histogram and 400M adjacency incidences. The maximum completion gap in this run was 210.8 ms. The small reference tests also verify that paused redraws of both views leave every coordinate and the step count unchanged.

## Previous monochrome overview

[Raw measurements](results/monochrome.json) · [Viewer source](https://github.com/HarryLuUMN/tenra-gallery/blob/main/assets/templates/network.html) · [Tested revision](https://github.com/HarryLuUMN/tenra/commit/0f1c197)

The default viewer starts the 100M-vertex, 200M-edge hubs network at ungrouped random positions with the standard force settings. Zoom in to see black points and light gray edges on white. Lines are sampled at 32,768 links and intersections keep the same shade. The solver processes all 200M links. Every visible node contributes to a pixel count. Gray levels vary linearly with those counts up to saturation at `max(1, 2N / zoom²)`, where zoom is the camera scale in pixels per world unit.

Use `{monochrome:true, opacity:0.16}` in `Tenra.networkGPU` to select this drawing mode. The HTML and the benchmark's `&demo` option share their display settings. Neither changes the solver or the initial position generator. The library keeps the original palette for existing callers.

| Graph | Scene | Median updates/s | Pooled updates/s | Min window | p95 ms | Max ms |
|---|---|---:|---:|---:|---:|---:|
| ba5b00c | overview | 38.16 | 38.44 | 37.93 | 36.2 | 79.7 |
| ba5b00c | camera | 38.35 | 37.66 | 35.82 | 35.3 | 104.7 |
| ba5b00c | force | 36.62 | 20.18 | 10.39 | 39.5 | 6648.4 |
| ba5b00c | all | 38.16 | 29.37 | 10.39 | 36.9 | 6648.4 |
| 0f1c197 | overview | 39.00 | 39.03 | 38.56 | 29.4 | 65.8 |
| 0f1c197 | camera | 36.99 | 36.96 | 36.91 | 31.6 | 76.0 |
| 0f1c197 | force | 38.38 | 38.10 | 37.22 | 29.8 | 40.5 |
| 0f1c197 | all | 38.38 | 38.01 | 36.91 | 30.5 | 76.0 |

Each revision ran once with the same three scenes and nine windows described below. The initial monochrome version [ba5b00c](https://github.com/HarryLuUMN/tenra/commit/ba5b00c) used a nonlinear gray scale and took 26.33 seconds to initialize. Its first pointer test included a 6.65-second gap in both animation callbacks and GPU completion callbacks. The linear version initialized in 31.77 seconds and averaged 38.01 completed updates/s. The cause of the earlier stall is unknown. These two runs cannot isolate a speed effect from the change in gray scale.

All ten audits per run matched the standard `hubs` record in [pacing.json](results/pacing.json) at [bd54f5b](https://github.com/HarryLuUMN/tenra/commit/bd54f5b). Each audit counted 100M nodes and 400M link incidences. The following historical tables use `demo` for the previous grouped configuration. Its initial positions, force settings and edge sample differ from the current viewer.

## Archived configurations

**At 100M vertices the connected graph with 200M links averaged 38.44 complete updates/s from random coordinates.** Its slowest 120-step window averaged 37.17 updates/s. The independent-endpoint graph averaged 34.57 updates/s. Its p95 completion gap reached 59.5 ms, compared with 37.0 ms in the single-frame run, despite similar throughput. The two batches do not isolate queue depth from machine load. Treat the grouped demo as a separate configuration on the same connected graph.

## Workloads

| Label | Vertices | Edges | Degree details | Coordinates and drawing |
|---|---:|---:|---|---|
| random | 100M | 100M | 12,894,413 isolates, maximum 14 | Random disk in BFS order, 32,768 line samples |
| hubs | 100M | 200M | Connected, maximum 575, 213,587 rows above 32 | Random disk, 32,768 line samples |
| demo | 100M | 200M | Same topology as hubs | Grouped initial coordinates, 131,072 line samples |

These are seeded synthetic workloads. Results do not establish a universal limit across densities, heavy-tailed graphs, adversarial inputs or real-world datasets. Use the random and hubs cases to evaluate layouts without supplied communities. The demo prioritizes visibility of the communities with shorter springs and weaker repulsion. A small graph with overlaps, a loop, a hub and isolates checks the actual GPU output against CPU before and after reordering, with and without approximate charge.

## Method

- Each run rotates overview, camera motion and scripted pointer repulsion over three rounds. Each of nine windows measures 120 solver steps plus draws after 20 warm-ups. Graph creation, device setup, shader compilation, the CPU reference and untimed checks are outside these windows. The camera and brush are scripted through the same uniforms as the viewer.
- One update per browser animation callback, with a bounded GPU queue. The rate includes draining all outstanding GPU work. Each update renders its input and computes the next state. The final configuration permits two outstanding frames, which can add input latency. The original allows one. The p95 and maximum are observed GPU completion callback gaps, pooled over 119 consecutive intervals per window. Browser scheduling and unrelated activity can affect tails. Minimum window is the slowest 120-step rate. No frames removed.
- The first audit and each post-window audit restore the full view and advance one extra step. The audit counts all 100M deposits in the pixel histogram, sums the integrated CSR row lengths on the GPU and counts coordinate pairs that changed between successive buffers. The row lengths must sum to twice the edge count. This measures logical coverage. Hardware memory transactions were not instrumented. Motion can be subpixel. Convergence or coordinate quantization may leave individual points still.
- Inputs use seed 42. Storage order changes which initial coordinate an ID gets when no positions are supplied. The random and hubs tests in formal.json used [636c4d0](https://github.com/HarryLuUMN/tenra/commit/636c4d0). The grouped demo ran with [73419f8](https://github.com/HarryLuUMN/tenra/commit/73419f8). The pacing comparison uses the [e715650](https://github.com/HarryLuUMN/tenra/commit/e715650) solver. The final hubs trial loads the bundled build at [cd33ee9](https://github.com/HarryLuUMN/tenra/commit/cd33ee9). Trial order was sequential and workload order changed across batches. The checker matches all audit summaries across queue depths.

## Final two-frame queue

| Graph | Scene | Median updates/s | Pooled updates/s | Min window | p95 ms | Max ms |
|---|---|---:|---:|---:|---:|---:|
| random | overview | 32.36 | 33.73 | 32.22 | 58.5 | 136.2 |
| random | camera | 34.76 | 34.65 | 34.12 | 62.7 | 80.5 |
| random | force | 35.03 | 35.36 | 34.75 | 60.2 | 105.7 |
| random | all | 34.76 | 34.57 | 32.22 | 59.5 | 136.2 |
| hubs | overview | 39.05 | 38.71 | 37.99 | 29.0 | 45.9 |
| hubs | camera | 38.29 | 38.23 | 37.83 | 29.7 | 33.6 |
| hubs | force | 38.79 | 38.39 | 37.17 | 29.9 | 50.5 |
| hubs | all | 38.57 | 38.44 | 37.17 | 29.5 | 50.5 |
| demo | overview | 38.73 | 38.78 | 38.69 | 48.9 | 86.8 |
| demo | camera | 36.93 | 37.08 | 35.55 | 38.2 | 76.4 |
| demo | force | 39.14 | 39.01 | 38.73 | 31.2 | 38.9 |
| demo | all | 38.73 | 38.27 | 35.55 | 36.6 | 86.8 |

## Startup cost

| Graph | Original init (s) | Final init (s) | Final generation (s) | Final index (s) |
|---|---:|---:|---:|---:|
| random | 22.5 | 172.8 | 7.0 | 164.2 |
| hubs | 6.8 | 21.3 | 7.6 | 10.3 |
| demo | 13.8 | 48.0 | 18.4 | 25.7 |

Initialization starts after the small reference test and ends when the GPU view has been constructed, before the first full-size audit. Generation and worker indexing are included in initialization. The random graph needs an extra BFS pass to improve locality. The index build took 164 seconds in the second run. The queue setting applies to frame submission after indexing. Each batch has one startup sample per case, so these times describe observed variability and cannot establish a queue effect on startup.

One attempt at the final hubs run ended with the browser error `OperationError: A valid external Instance reference no longer exists.` It produced no complete record. The table includes the successful retry in a fresh tab with identical parameters. The cause of the error is unresolved.

## Original single-frame queue

| Graph | Scene | Median updates/s | Pooled updates/s | Min window | p95 ms | Max ms |
|---|---|---:|---:|---:|---:|---:|
| random | overview | 34.80 | 35.22 | 34.34 | 35.8 | 77.1 |
| random | camera | 33.24 | 33.78 | 31.93 | 38.3 | 41.9 |
| random | force | 34.08 | 34.45 | 33.39 | 36.2 | 60.4 |
| random | all | 34.34 | 34.47 | 31.93 | 37.0 | 77.1 |
| hubs | overview | 36.20 | 36.64 | 36.19 | 32.3 | 97.9 |
| hubs | camera | 36.32 | 35.80 | 33.02 | 35.2 | 40.4 |
| hubs | force | 37.07 | 36.74 | 35.56 | 32.9 | 118.1 |
| hubs | all | 36.32 | 36.39 | 33.02 | 33.5 | 118.1 |
| demo | overview | 37.20 | 37.19 | 35.01 | 31.9 | 54.3 |
| demo | camera | 35.45 | 34.26 | 31.56 | 35.9 | 226.1 |
| demo | force | 34.69 | 34.04 | 29.62 | 37.5 | 252.3 |
| demo | all | 35.45 | 35.11 | 29.62 | 35.1 | 252.3 |

## Reproduce

From the Tenra root, run `python3 -m http.server 8000 --bind 127.0.0.1`. Open each address separately in a visible WebGPU browser tab. Wait for **Finished** and select **Save trial JSON** before moving on.

- `http://127.0.0.1:8000/benchmarks/network/run.html?kind=random&frames=120&runs=3`
- `http://127.0.0.1:8000/benchmarks/network/run.html?kind=hubs&frames=120&runs=3`
- `http://127.0.0.1:8000/benchmarks/network/run.html?kind=hubs&demo&frames=120&runs=3`

The third address runs the current monochrome viewer configuration. To reproduce the original grouped two-frame demo, use the harness at [bd54f5b](https://github.com/HarryLuUMN/tenra/tree/bd54f5b/benchmarks/network).

Run `python3 benchmarks/network/verify.py` to recompute the tables in chronological order. The script checks nine records, 9,720 timed updates and 90 audit summaries across both queue settings and both monochrome runs. The raw JSON contains all completion timestamps. The test can detect timing outliers and missed coverage. It does not measure physical display refresh or layout quality.

## API

```js
// Load tenra.js first. Each consecutive pair of integers describes one undirected link.
const view = await Tenra.networkGPU(canvas, vertexCount, edges)
async function draw() {
  await view.frame()
  requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
```

Supply `edges` as a flat `Uint32Array` of zero-based endpoint pairs. Include isolated vertices in `vertexCount`. Stop scheduling frames before calling `view.destroy()`. This experimental WebGPU path requires room for the graph in memory. The node limit is 200 million. Edge buffers above 2 GiB use synchronous indexing to avoid browser transfer limits. At 400 million edges, allow 3.2 GB per storage binding and expect a pause during loading. The largest individual buffer must fit both device storage binding and buffer limits.

The solver reads both directions of each edge, averages Hooke forces by degree and applies damped Verlet integration. Compressed coordinates are signed normalized 16-bit pairs on a bounded domain. Rest length is 0.03. A stretched link attracts and a compressed link repels. There is no all-pairs charge. Loops contribute zero force and two incidences. Parallel edges retain multiplicity. Each vertex deposits a density count when in the viewport. By default up to 32,768 input links are stroked at regular index intervals. Set edgeBudget to choose another display limit independently from physics.

## Development history

The first 20-frame checks in baseline.json use the M4 Pro and Edge 159, after b11493e lacked this path. Run run.html in a WebGPU browser under localhost. The community case is a ring with additional edges including random local chords, block hubs and cross-block connections. The random case draws endpoints independently using successive xorshift32 outputs. Both are synthetic multigraphs. Each diagnostic audit adds a step and sums row lengths in the GPU integration pass, checks node deposits and scans both state buffers.

For scattered vertex IDs, set `reorder:true` for breadth-first renumbering of every connected component before uploading. Both endpoints and user-supplied positions are permuted consistently. Reading positionsAt(k) returns the first k original IDs. It needs a full position download when reordered. Without supplied coordinates, the deterministic initializer seeds positions in storage order. The two random-endpoint development tests therefore use identical edges and different node-to-seed assignments. Large inputs are indexed in a worker to keep the page responsive.

The run page compares a GPU step with an independent CPU spring step on the same input coordinates with and without reordering, including an odd vertex count, isolates, a hub, a loop and parallel edges. Maximum allowed coordinate difference is 1.1 signed-normalized steps.

With the charge extension the default now adds an approximate long-range force and weak confinement. Each step evaluates a 48 × 48 field using up to 4,096 evenly spaced source IDs in storage order, then samples it bilinearly for every vertex. This source sample may overrepresent regular IDs. The field is approximate, independent of the camera, and does not thin the input adjacency. Set charge to 0 for the original spring-only path. The first four adjacency reads are unrolled. charge.json contains the two 60-step-per-scene trials. Their timing includes both changes so it cannot isolate one optimization.

For million-node inputs or larger, automatic reordering samples edge-ID distances and enables BFS ordering when more than a quarter span over 65,536 IDs. Pass reorder explicitly to override. With consume:true the worker takes ownership of the entire input buffer, including any sibling views. The default preserves caller input. The optional seedBlock value groups consecutive storage IDs at initialization only. Defaults use randomly dispersed coordinates.

hubs.json exercises 100M vertices and 200M explicit edges, both grouped and random initial coordinates. Each vertex attaches to a random predecessor in a 4096-node block, with boundary vertices connecting blocks. A second endpoint favors early local IDs by a fourth power transform, or is drawn from a larger 262144-vertex region (6.7%) or the whole graph (0.3%). The solver receives no edge generation rules.
