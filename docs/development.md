# Development

[Tenra](../README.md) · [Browser API](api.md) · [Examples](https://github.com/HarryLuUMN/tenra-gallery/tree/main/examples) · [Benchmarks](../benchmarks/)

The built library is checked in. Standalone viewers and notebooks live in [Tenra Gallery](https://github.com/HarryLuUMN/tenra-gallery). Use Node.js 22 and Python 3 to work on the project. Run commands from the repository root.

## Build and test

```sh
npm ci
npm run build
npm run check
npm run check:results
```

- `npm run build` assembles the classic browser / CommonJS and isolated ESM builds. Edit [tenra.d.ts](../tenra.d.ts) to change the public declarations.
- `npm test` runs the Node suites, including software rendering tests with `@napi-rs/canvas`. The mocked GPU tests check setup and command order. Hardware testing uses the [browser harnesses](../benchmarks/README.md#run-a-browser-experiment).
- `npm run check:build` compares the checked-in library with its source. It writes nothing.
- `npm run check:results` validates the saved studies without running new trials. Gallery reproduction has [separate instructions](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/README.md#build-notes).

## Where to edit

[scripts/build.cjs](../scripts/build.cjs) assembles [tenra.js](../tenra.js) from [assets/](../assets/). The [binary tree extension](../assets/tree.js) ships in both builds. The [network fixture](../benchmarks/network/fixture.js) supplies synthetic test edges. The [Starweave input](../benchmarks/compare/star-input.js) preserves the seeded benchmark independently of changes to the gallery.

For changes to the [C kernels](../assets/raster/), use a wasm32-capable Clang and wasm-ld, or set `CC=zig` for each shell command. The scripts update the embedded WebAssembly in the source modules.

```sh
sh assets/raster/build.sh
sh assets/raster/build-force.sh
npm run build
npm test
```

## Release checks

`npm run check` verifies the generated files, runs unit and TypeScript tests, installs an actual tarball in an empty directory and builds the documentation. The package test runs the consumer offline. Both module formats must import without a DOM. CI repeats these checks on Node.js 22 and 24.

- For the framework integration tests, run `npm install --no-save --ignore-scripts react-dom@19.2.4 jsdom@26.1.0`, then `npm run test:adapters`.
- For the browser checks, point `CHROME_PATH` at a Chromium executable and run `npm run test:browser`. Set `TENRA_REQUIRE_WEBGPU=1` to fail on hosts without a WebGPU adapter. Read the hardware vendor in the output before reporting GPU results.
- For the documentation site, edit [docs/site](site/), run `npm run docs:build` and preview with `python3 -m http.server 8000 --bind 127.0.0.1 --directory _site`. Check the sample, search, narrow screens and theme controls. The release maintainer publishes the reviewed static files to the root of the `gh-pages` branch with `npm run docs:publish` from a clean, pushed main checkout.
- For a version change, update package.json, the lockfile and site version references together. Rebuild both entry points, run the checks, review `npm pack --dry-run`, then tag the tested commit. [Release notes](../CHANGELOG.md) describe compatibility and backend limits.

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
