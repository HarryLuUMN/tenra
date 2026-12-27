# Release history

## 0.2.0

- Added a managed graph viewer with object IDs, typed arrays, camera control, force playback, node and edge events, selection, labels, arrowheads, plugins, updates, resize handling and PNG export.
- Added optional React and Vue bindings, browser ESM, CommonJS, TypeScript declarations and an installable package with no mandatory runtime dependencies.
- Added reusable Grid32 and Grid256 layout sessions with pinning, cancellation and readback. The tree APIs are included in the main build.
- Added [documentation](https://harryluumn.github.io/tenra/) and [runnable notebooks](https://github.com/HarryLuUMN/tenra-gallery/tree/main/examples).

### Compatibility

Existing classic script calls such as `Tenra.render("id", xy, edges)` still work. Modules import named functions or the `Tenra` constructor. CommonJS consumers should use the value returned by `require("tenra")`. Importing modules does not create window globals.

The general WebGPU network, tree solver and specialized Atlas renderer remain experimental. The automatic density path starts at one million nodes, needs WebGPU and uses normalized coordinates. Individual picking, labels, arrows and drag apply to regular node views. Full-network mode samples visible lines independently of the complete solver. See [limits](https://harryluumn.github.io/tenra/#limits) before allocating large graphs.
