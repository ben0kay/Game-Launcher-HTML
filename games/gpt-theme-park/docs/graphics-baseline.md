# GFX-01 and GFX-02 rendering baseline

Run on 2026-12-12 with headless Chromium and the SwiftShader software WebGL backend. The desktop viewport was 1280 × 800 and the emulated phone viewport was 390 × 844, both with device pixel ratio 1. These are measurements from the test host, not physical phone or desktop GPU estimates.

All rows use render resolution 0.75, the fitted starter-park camera, 09:10 park time, paused simulation, and no active interface overlay. The small park has 21 placed objects and four visitors. The crowded park has 177 placed objects and 36 visitors. Both use the same animated rides and guest meshes throughout their respective comparisons. Sunlight uses the Balanced lighting controls without shadows. The combined row uses the Enhanced effects at resolution 0.75 to isolate the effect cost from the Enhanced preset’s higher pixel count.

After five warm-up draws, each sample rendered 31 frames. Frame interval is the mean of 30 requestAnimationFrame intervals, and FPS is its reciprocal. Draw time is the median elapsed time around scene submission and a WebGL finish call. Buffer memory includes allocated WebGL vertex and delay buffers, including cached buffers. It excludes framebuffers, CPU mesh data, and driver overhead.

| Viewport | Scene | Mode | Frame interval (ms) | FPS | Draw time (ms) | Submitted triangles | Draw calls | Buffers (MiB) |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Desktop 960×600 | Small | v0.5.76 Classic | 73.9 | 13.5 | 0.4 | 56,496 | 14 | 6.29 |
| Desktop 960×600 | Crowded | v0.5.76 Classic | 100.0 | 10.0 | 1.6 | 199,762 | 26 | 15.52 |
| Desktop 960×600 | Small | v0.5.77 Classic | 72.2 | 13.8 | 0.4 | 56,496 | 14 | 7.33 |
| Desktop 960×600 | Small | v0.5.77 Sunlight | 71.7 | 14.0 | 0.5 | 56,496 | 14 | 7.33 |
| Desktop 960×600 | Small | v0.5.77 Sunlight + shadows | 87.8 | 11.4 | 0.5 | 83,764 | 16 | 8.73 |
| Desktop 960×600 | Crowded | v0.5.77 Classic | 85.0 | 11.8 | 1.6 | 199,762 | 26 | 18.11 |
| Desktop 960×600 | Crowded | v0.5.77 Sunlight | 80.0 | 12.5 | 2.6 | 199,762 | 26 | 18.11 |
| Desktop 960×600 | Crowded | v0.5.77 Sunlight + shadows | 142.2 | 7.0 | 3.0 | 351,650 | 28 | 19.50 |
| Phone 293×460 | Small | v0.5.76 Classic | 50.0 | 20.0 | 0.4 | 56,496 | 14 | 6.29 |
| Phone 293×460 | Crowded | v0.5.76 Classic | 67.2 | 14.9 | 1.7 | 199,762 | 26 | 15.52 |
| Phone 293×460 | Small | v0.5.77 Classic | 46.7 | 21.4 | 0.4 | 56,496 | 14 | 7.33 |
| Phone 293×460 | Small | v0.5.77 Sunlight | 46.7 | 21.4 | 0.7 | 56,496 | 14 | 7.33 |
| Phone 293×460 | Small | v0.5.77 Sunlight + shadows | 62.8 | 15.9 | 0.6 | 83,764 | 16 | 8.73 |
| Phone 293×460 | Crowded | v0.5.77 Classic | 74.4 | 13.4 | 1.7 | 199,762 | 26 | 18.11 |
| Phone 293×460 | Crowded | v0.5.77 Sunlight | 68.3 | 14.6 | 3.0 | 199,762 | 26 | 18.11 |
| Phone 293×460 | Crowded | v0.5.77 Sunlight + shadows | 144.4 | 6.9 | 2.7 | 351,650 | 28 | 19.50 |

The sampled Classic framebuffers matched the prior version exactly at both viewport sizes. Sunlight changed shading without adding triangles or draw calls. The packed normal and shade attribute added about 1.04 MiB in the small park and 2.59 MiB in the crowded park. The combined option added two draw calls in these fixtures for the existing projected-shadow pass. That pass accounted for most of the measured increase in crowded-scene frame interval. Software rendering timings varied across runs and viewport sizes.

Browser checks covered title previews, device-local legacy settings, preset switching, overrides, pause, defaults, cached offline launch, and forced optional-shader failure. The fallback used the Classic shader and hid unavailable lighting controls.
