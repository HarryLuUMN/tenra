# Tenra benchmarks

Start with [explicit networks](network/) for ordinary graphs. The tree experiment uses implicit parent and child indices. The two workloads have different memory costs.

| Study | What it measures | Evidence |
| --- | --- | --- |
| [Network](network/) | Full solver with either neighborhood drawing or a full density view, up to 200M vertices and 400M input edges | [200M navigation](network/results/scale.json) · [Local view](network/results/detail.json) · [Full view](network/results/monochrome.json) |
| [Tree](tree/) | WebGPU simulation and edge projection on a 100M-node binary tree | [Full edges](tree/results/full.json) · [Level of detail](tree/results/lod.json) |
| [Version comparisons](compare/) | Paired layout, rendering, interaction and graph construction runs | [Raw samples](compare/results/) |
| [GPU grid](gpu-grid/) | Grid and Barnes–Hut layout speed and numerical checks | [Validation](gpu-grid/results/validation.json) |
| [Starweave gallery](galaxy/) | Library comparisons with matched graph inputs | [Gallery](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/Starweave-Gallery.html) · [Images](https://github.com/HarryLuUMN/tenra-gallery/tree/main/comparison/shots) · [Measurements](galaxy/results/) |

[优化迭代记录](optimization-history.md) · [Paired measurements](optimization-history.csv)

## Verify the saved runs

From the repository root, run `npm run check:results` with Python 3 installed. It checks the network, tree, version comparison and grid archives. It reads local files and needs no GPU. The gallery has separate [build and motion checks](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/README.md#build-notes).

## Run a browser experiment

Serve the repository with `python3 -m http.server 8000 --bind 127.0.0.1`. Open one test at a time in a visible, WebGPU-capable tab.

- [100M explicit network, local drawing](http://127.0.0.1:8000/benchmarks/network/run.html?kind=hubs&detail&frames=120&runs=3)
- [100M explicit network, density overview](http://127.0.0.1:8000/benchmarks/network/run.html?kind=hubs&demo&frames=120&runs=3)
- [100M binary tree](http://127.0.0.1:8000/benchmarks/tree/run.html?frames=240&runs=3)

Each study keeps its recorded data in `results/`. Save new trials separately with their revision, hardware, browser, input and settings. The study notes specify which timings include setup, GPU synchronization and drawing.

## Selected historical comparisons

On an Apple M4 Pro, a **300-step WebGPU layout** of 94,893 nodes and 3,260,967 undirected edges took **127.65 ms** with Grid32, down from 205.50 ms. This measures the public call through returned coordinates, including graph preparation and GPU setup.

| Operation | [Previous version](https://github.com/HarryLuUMN/tenra/commit/0428fa36b93eb71dc82c9dfbbec7fef3b07c37ce) | Measured candidate | Speedup |
| --- | ---: | ---: | ---: |
| Grid32, 300 steps | 205.50 ms | 127.65 ms | **1.61×** |
| Grid256, 300 steps | 273.25 ms | 186.05 ms | **1.47×** |
| Live force step, 50k nodes and 100k edges | 23.03 ms | 11.62 ms | **1.98×** |
| Software redraw at 8×, 10k nodes and 30k edges | 13.40 ms | 7.67 ms | **1.75×** |
| Starweave generation, 1.75M nodes, before upload | 285.16 ms | 20.34 ms | **14.02×** |
| Starweave pick, 1.75M nodes | 11.35 ms | 2.00 ms | **5.68×** |
| Starweave frame with links at 1×, batched | 19.45 ms | 17.23 ms | **1.13×** |

Results are local medians from Edge 159 and Node 22. An independent 1,000-step audit with per-node work counters measured 0.3119 ms/step for Grid32 and 0.4322 ms/step for Grid256. Median final sampled repulsion error went from 1.998% to 1.940% for Grid32 and from 0.406% to 0.426% for Grid256. Drawing, layout and graph generation have separate timings.

[Paired results, raw samples and reproduction commands](compare/README.md) · [Original Grid and Barnes–Hut study in Edge 158](gpu-grid/README.md)
