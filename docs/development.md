# Development

[Tenra](../README.md) · [Browser API](api.md) · [Examples](https://github.com/HarryLuUMN/tenra-gallery/tree/main/examples) · [Benchmarks](../benchmarks/)

The built library is checked in. Standalone viewers and notebooks live in [Tenra Gallery](https://github.com/HarryLuUMN/tenra-gallery). Use Node.js 22 and Python 3 to work on the project. Run commands from the repository root.

## Build and test

```sh
npm install
npm run build
npm test
npm run check:build
npm run check:results
```

- `npm run build` assembles the browser library.
- `npm test` runs the Node suites, including software rendering tests with `@napi-rs/canvas`. The mocked GPU tests check setup and command order. Hardware testing uses the [browser harnesses](../benchmarks/README.md#run-a-browser-experiment).
- `npm run check:build` compares the checked-in library with its source. It writes nothing.
- `npm run check:results` validates the saved studies without running new trials. Gallery reproduction has [separate instructions](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/README.md#build-notes).

## Where to edit

[scripts/build.cjs](../scripts/build.cjs) assembles [tenra.js](../tenra.js) from [assets/](../assets/). The [binary tree extension](../assets/tree.js) loads separately. The [network fixture](../benchmarks/network/fixture.js) supplies synthetic test edges. The [Starweave input](../benchmarks/compare/star-input.js) preserves the seeded benchmark independently of changes to the gallery.

For changes to the [C kernels](../assets/raster/), use a wasm32-capable Clang and wasm-ld, or set `CC=zig` for each shell command. The scripts update the embedded WebAssembly in the source modules.

```sh
sh assets/raster/build.sh
sh assets/raster/build-force.sh
npm run build
npm test
```

## Updating examples

Edit [templates](https://github.com/HarryLuUMN/tenra-gallery/tree/main/assets/templates), [examples](https://github.com/HarryLuUMN/tenra-gallery/tree/main/examples) and [comparison tools](https://github.com/HarryLuUMN/tenra-gallery/tree/main/comparison/runner) in Tenra Gallery. To try a committed engine revision with the examples, check out the two repositories side by side. From the engine root run the following commands.

```sh
cd ../tenra-gallery
npm run sync
npm test
```

Set `TENRA_ROOT` to the engine checkout if it lives elsewhere. Sync copies the committed bundle, tree extension and network fixture, records the revision and rebuilds the standalone pages and starter archive. The comparison has [its own build process](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/README.md#build-notes).

## Recorded experiments

Each study stores measurements under `benchmarks/<study>/results/`. The [paired comparison](../benchmarks/compare/) and browser harnesses run from this repository. See the [last combined checkout](https://github.com/HarryLuUMN/tenra/tree/a2637e4a57912ed27eb336aa3dac1c6d6ffa0da6) for previous demo paths.

Tenra grew out of [Tenra.jl](https://github.com/HarryLuUMN/tenra.jl) and its [WebGPU layout experiment](https://github.com/HarryLuUMN/tenra.jl/tree/83424d457132a123d75df51b0b234f3fab070cbe/benchmarks/gpu-grid).
