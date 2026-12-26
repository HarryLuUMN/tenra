# Starweave comparison data

[Recorded data](results/) · [Interactive gallery](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/Starweave-Gallery.html) · [Screenshots](https://github.com/HarryLuUMN/tenra-gallery/tree/main/comparison/shots) · [Build and motion checks](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/README.md#build-notes)

The original measurements stay here. The [comparison tools](https://github.com/HarryLuUMN/tenra-gallery/tree/main/comparison/runner) and portable viewer live in Tenra Gallery with a copy of the inputs needed to rebuild the page.

The gallery uses one initial frame at 1200 × 800. The generator in [the Starweave template](https://github.com/HarryLuUMN/tenra-gallery/blob/main/assets/templates/starweave.html) supplies coordinates and endpoints for each size. Small cases are regenerated. NetV requires merging reciprocal edges. The backends differ in opacity, antialiasing, point radii, color support and camera fitting. Visual comparisons describe these implementations and settings. Timing samples include readback. See [measurements.json](results/measurements.json) for the raw frame durations in milliseconds. A missing measurement indicates no recorded sample.

## Interpreting the timings

[End-to-end samples](results/starweave-e2e.json) include the layout step, coordinate transfer, WebGL drawing with links at 1200 × 800 and a one-pixel read for synchronization. They exclude setup, validation and browser presentation. The engines use different force models. These timings measure update costs and cannot establish time to equal layout quality.

See the [motion settings](https://github.com/HarryLuUMN/tenra-gallery/blob/main/comparison/README.md#motion) for the matched solver and backend-specific modes. Archived screenshots and frame timings predate the shared layout.
