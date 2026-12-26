# Tenra performance comparison

[Recorded data](results/) · [All benchmarks](../README.md)

The control is [0428fa3](https://github.com/HarryLuUMN/tenra/commit/0428fa36b93eb71dc82c9dfbbec7fef3b07c37ce). The candidate uses the source files in this revision. Both ran locally on an Apple M4 Pro, with Edge 159 (Apple Metal 3) for GPU tests and Node 22.22.3 for CPU tests. The numbers below are medians in milliseconds. Speedup divides the old median by the new median. Each row measures a different operation. Ratios do not multiply.

## GPU layout

| pkustk13, 94,893 nodes | Old | New | Speedup | Faster pairs |
| --- | ---: | ---: | ---: | ---: |
| Public API, Grid32, 300 steps | 205.50 | 127.65 | 1.61× | 6/6 |
| Public API, Grid256, 300 steps | 273.25 | 186.05 | 1.47× | 6/6 |
| Audited Grid32, per step | 0.46035 | 0.31190 | 1.48× | 8/8 |
| Audited Grid256, per step | 0.61110 | 0.43215 | 1.41× | 8/8 |

[Public API trials](results/api.json) time the complete promise from the call with 3,260,967 undirected endpoint pairs through returned coordinates. This includes CSR construction, device acquisition, compilation requests, upload, simulation and readback. The harness removes diagonal entries, warms each version once per cutoff, then alternates order over seeds 301–306. Each call requests a new device. The browser can cache compiled shaders. The 100 ms pause between calls is outside timing. An earlier back-to-back run stalled partway through and was discarded. Returned positions must be finite and mean edge length positive.

[Audited trials](results/grid.json) use the original CSR including diagonal entries. Each run checks all 94,893 vertex counters and 6,616,827,000 neighbor visits over 1,000 steps. Timing includes command encoding, submission and queue completion. It excludes setup, verification, rendering and readback. Each cutoff has eight paired starts, seeds 201–208, with alternating order. The [audit harness](../gpu-grid/grid.js) compares repulsion for 128 targets against all sources and replays their integration. Maximum sampled replay residual stayed below 0.0000001.

| Median sampled relative L2 error | Old, initial | New, initial | Old, final | New, final |
| --- | ---: | ---: | ---: | ---: |
| Grid32 | 0.498% | 0.498% | 1.998% | 1.940% |
| Grid256 | 0.060% | 0.060% | 0.406% | 0.426% |

The initial probe uses shared positions. Atomic insertion order can change trajectories, so each last probe uses that run's own positions. The Grid256 final error rose 0.020 percentage points in this sample. These measurements cover one graph on one device. They do not establish convergence or perceptual quality.

The GPU kernels combine eight positions per bounds invocation, expand short stencil rows, load four neighbors together and sum them in the original order. Public calls skip audit writes. [Host-only timings](results/host.jsonl) use a recording device stub and measure JavaScript work in isolation, including a simulated readback. They exclude actual GPU work. For one million nodes and two million edges the median fell from 99.68 to 21.89 ms.

## Motion and rendering

| Workload | Old | New | Speedup |
| --- | ---: | ---: | ---: |
| Force step, 5k nodes, 10k edges | 2.008 | 0.985 | 2.04× |
| Force step, 50k nodes, 100k edges, uniform | 23.031 | 11.620 | 1.98× |
| Force step, 50k nodes, 100k edges, clustered | 23.381 | 11.667 | 2.00× |
| Software redraw, 10k nodes, 30k edges, 1× | 9.858 | 8.212 | 1.20× |
| Same scene, 2.5× | 20.920 | 16.321 | 1.28× |
| Same scene, 8× | 13.398 | 7.667 | 1.75× |
| Same scene, cached pan, 1× | 0.090 | 0.088 | 1.02× |

[Force trials](results/force.jsonl) use three warmup batches and eleven alternating timed pairs. Every batch checks position bytes. Additional fixtures cover coincident points, pinning, release and grid transitions. A Morton ordering groups targets that share source cells. SIMD processes four targets in parallel with a scalar fallback. The additional scratch space is at most 20 bytes per node plus four bytes per leaf cell when repulsion is enabled.

[Raster trials](results/raster.jsonl) use an 800 × 600 software canvas, five warmup draws and 21 paired timings including presentation. Coverage lookup and precomputed marker offsets cost about 191 KiB per rasterizer. The verification pass checks 270 additional camera frames byte for byte. Cached pan and points-only rendering showed little change.

## Starweave

| 1,750,000 stars, 3,500,000 links | Old | New | Speedup |
| --- | ---: | ---: | ---: |
| Graph generation, CPU only | 285.16 | 20.34 | 14.02× |
| Pick one node | 11.35 | 2.00 | 5.68× |
| Frame at 1× | 19.450 | 17.225 | 1.13× |
| Frame at 2.5× | 12.258 | 10.850 | 1.13× |
| Frame at 8× | 8.550 | 6.925 | 1.23× |
| Frame at 1×, links hidden | 3.683 | 3.658 | 1.01× |

[Generation](results/graph.json) times allocation and seeded generation with GPU upload stubbed out, over ten alternating pairs after two warmups. The builder skips ahead in the same random stream to compute consecutive values in parallel. Coordinates, community IDs, brightness and links must match byte for byte. This timing excludes GPU upload, community classification, shader compilation and first paint.

[Frame trials](results/star.json) use one WebGL 2 context with separate state textures and vertex arrays, a 1788 × 1101 drawing buffer, camera motion, springs, pointer force and a traveling pulse. Each of nine alternating batches measures 12 frames plus a one-pixel synchronization read, after one warmup batch. The comparison covers six frame checks at 1× to 20× including a displaced star, a paused frame and release. All state values and RGBA bytes matched. These are batch times per frame. Browser presentation and frame scheduling are measured separately by **Find limit**.

The picker compares a full state readback and CPU search against a depth-tested, one-pixel integer framebuffer. All twelve query IDs matched. Near-ties can differ because the GPU uses floating-point shader arithmetic and 24-bit depth. The renderer culls only fully hidden communities and always submits their cross-community links. Every simulated step still updates the full network.

### Live browser sweep

The built-in test reports browser animation callbacks with links, forces, pan and zoom. Each cell lists average FPS and p95 frame interval in milliseconds. All three runs used the same window at 1788 × 1101. The first optimized sweep preceded the last CPU-only graph generation change. Generation is outside the timed window. One interrupted sweep was discarded.

| Nodes | Control | Optimized, first sweep | Optimized, repeat |
| ---: | ---: | ---: | ---: |
| 1,500,000 | 73.1 / 17.7 | 73.4 / 17.4 | 83.0 / 17.4 |
| 1,750,000 | 63.5 / 25.0 | 65.8 / 25.0 | 68.7 / 17.6 |
| 2,000,000 | 59.4 / 25.1 | 58.5 / 25.1 | 62.8 / 25.0 |
| 2,500,000 | 46.8 / 25.9 | 49.8 / 25.4 | 49.1 / 25.7 |
| 3,000,000 | 40.2 / 33.3 | 42.1 / 33.1 | 41.5 / 32.6 |

Only 1.5M met both thresholds in both optimized runs. The 1.75M default passed on the repeat. None of the higher tiers reached the 22 ms p95 threshold. These short sweeps illustrate variability and are separate from the fixed-work measurements.

## Reproduce

Use a separate checkout for the control. Run the following from the candidate root. No GPU is required to inspect the saved results.

```sh
python3 benchmarks/compare/analyze.py
git worktree add --detach ../tenra-control 0428fa36b93eb71dc82c9dfbbec7fef3b07c37ce
npm install
npm run build
npm test
node benchmarks/compare/force.cjs ../tenra-control
node test/grid.cjs ../tenra-control
node benchmarks/compare/raster.cjs ../tenra-control --verify
node benchmarks/compare/graph.cjs ../tenra-control
node benchmarks/compare/star.cjs ../tenra-control
```

For the WebGPU pages, obtain the [pkustk13 input](../gpu-grid/README.md#replicate) and run the packer from its own directory. Keep the original ZIP outside the repository.

```sh
(cd benchmarks/gpu-grid && python3 pack.py /path/to/pkustk13.zip)
node benchmarks/compare/grid.cjs ../tenra-control
node benchmarks/compare/api.cjs ../tenra-control
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [pair-grid.html](http://127.0.0.1:8000/pair-grid.html), [pair-api.html](http://127.0.0.1:8000/pair-api.html) and [pair-star.html](http://127.0.0.1:8000/pair-star.html) one at a time in a hardware-accelerated browser. Wait for completion and choose **Save results**.

For the live sweep, serve a sibling [Tenra Gallery](https://github.com/HarryLuUMN/tenra-gallery) checkout in a second terminal with `python3 -m http.server 8001 --bind 127.0.0.1 --directory ../tenra-gallery`. Check the [bundled engine revision](https://github.com/HarryLuUMN/tenra-gallery/blob/main/assets/engine-revision.txt) before collecting data. Open [Starweave](http://127.0.0.1:8001/examples/starweave.html#bench=1500000) and leave the tab visible. Each tier runs for 3.2 s including 0.6 s warmup. Store any new captures separately to preserve the checked-in results.

The WebAssembly binaries can be rebuilt with Zig 0.16.0 before running the bundle build.

```sh
CC=zig sh assets/raster/build.sh
CC=zig sh assets/raster/build-force.sh
npm run build
```
