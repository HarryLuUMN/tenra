# Development

[Tenra](../README.md) · [Browser API](api.md) · [Examples](../examples/) · [Benchmarks](../benchmarks/)

The public library and standalone viewers are checked in so a download works without a development environment. Use Node.js 22 and Python 3 to work on the project. Run commands from the repository root.

## Build and test

```sh
npm install
npm run build
npm test
npm run check:build
npm run check:results
```

- `npm run build` assembles the library and offline pages, then packages the starter ZIP. The ZIP uses a sibling script path so the extracted folder runs on its own.
- `npm test` runs the Node suites, including software rendering tests with `@napi-rs/canvas`. The mocked GPU tests check setup and command order. Hardware testing uses the [browser harnesses](../benchmarks/README.md#run-a-browser-experiment).
- `npm run check:build` compares the checked-in outputs with their source and checks every file in the starter. It writes nothing.
- `npm run check:results` validates the saved studies without running new trials. Gallery reproduction has [separate instructions](../benchmarks/galaxy/README.md#build-notes).

## Where to edit

| Change | Source | Output |
| --- | --- | --- |
| Browser library | [JavaScript modules](../assets/) and [module order](../scripts/build.cjs) | [tenra.js](../tenra.js) |
| Main interactive page | [index.html](../index.html) | Runs directly with the root bundle |
| General network viewer | [Template](../assets/templates/network.html), [fixture generator](../assets/net-demo.js), [WebGPU solver](../assets/network.js) | [network.html](../network.html) |
| Minimal example and binary tree | [Minimal template](../assets/templates/minimal.html), [tree template](../assets/templates/tree.html), [tree solver](../assets/tree.js) | [minimal.html](../examples/minimal.html) and [tree.html](../examples/tree.html) |
| Starweave | [Template](../assets/templates/starweave.html) and [renderer](../assets/atlas.js) | [starweave.html](../examples/starweave.html) |
| Starter archive | [Quick start](../examples/quickstart.html), [packager](../scripts/starter.py), bundle and license | [Tenra-Starter.zip](../Tenra-Starter.zip) |

For changes to the [C kernels](../assets/raster/), use a wasm32-capable Clang and wasm-ld, or set `CC=zig` for each shell command. The scripts update the embedded WebAssembly in the source modules.

```sh
sh assets/raster/build.sh
sh assets/raster/build-force.sh
npm run build
npm test
```

## Paths after the reorganization

The root entry points `index.html`, `network.html`, `tenra.js` and `Tenra-Starter.zip` retain their paths. Update older bookmarks to the four smaller examples under [examples/](../examples/). The former `atlas.html` source is now [the Starweave template](../assets/templates/starweave.html). Use `npm run build` in place of `node build.cjs`.

Each study stores measurements under `benchmarks/<study>/results/`. The original paths remain available in the [pre-move snapshot](https://github.com/HarryLuUMN/tenra/tree/48726311d453eba8fd5bd764bcbee4956fc6b4c5). The browser comparison scripts live in [galaxy/runner/](../benchmarks/galaxy/runner/), and the paired force and raster scripts live in [compare/](../benchmarks/compare/).

Tenra grew out of [Tenra.jl](https://github.com/HarryLuUMN/tenra.jl) and its [WebGPU layout experiment](https://github.com/HarryLuUMN/tenra.jl/tree/83424d457132a123d75df51b0b234f3fab070cbe/benchmarks/gpu-grid).
