# TRMNL-Horizon Devpost Submission

## Elevator pitch

TRMNL-Horizon is a self-hosted BYOS server and hardware-focused browser studio for designing exactly what a TRMNL 7.5 inch e-paper display will render. It combines an 800x480 1-bit framebuffer, four native screen presets, multiple dithering kernels, battery physics, Liquid template export, and auditable proof artifacts in one zero-dependency project.

## Links

- Live demo: [https://aariv.xyz/trmnl-horizon/](https://aariv.xyz/trmnl-horizon/)
- Repository: [https://github.com/draarivpatel-ui/trmnl-horizon](https://github.com/draarivpatel-ui/trmnl-horizon)

## 60-second judge demo script

**0 to 10 seconds:** Open the live workbench. Point to the physical TRMNL bezel preview, the top metrics for **800 x 480**, **48,062 Bytes**, ink coverage, and estimated battery life. The active screen is **01 // Corridor Dispatch**.

**10 to 20 seconds:** Click through **02 // Orbital Ephemeris**, **03 // Lab Bench Telemetry**, and **04 // Rhythm Almanac**. Each preset is a real 800x480 framebuffer render, not a static screenshot. Return to a preset and press **LUT Flash Refresh** to simulate the UC8179 full waveform inversion flash.

**20 to 30 seconds:** In **1-Bit E-Paper Dithering Pipeline**, switch between **Atkinson**, **Floyd-Steinberg**, **Bayer 4x4**, **Bayer 8x8**, **2-Bit Grayscale**, and **1-Bit Threshold**. Watch the white-pixel, black-pixel, render-time, and ink-coverage readouts update.

**30 to 40 seconds:** Change **Refresh Interval**, **LiPo Cell Voltage**, **Wi-Fi Signal Strength**, and **Battery Pack Capacity** in the ESP32-C3 power panel. Point out wakes per day, wake burst, daily draw, and remaining life. Then press **Simulate Wake & Poll /api/display** and inspect the BYOS firmware protocol panel for `GET /api/display`, `GET /api/setup`, or `POST /api/log`.

**40 to 50 seconds:** Scroll to the **16-Combo Screen x Dither Comparator Matrix**. It runs the real engine across four screens and four kernels, showing ink percentage, horizontal runs, RLE bytes, entropy, PSNR, SSIM, and exact BMP size verification. Use the RSSI and pack chips on the **Battery Autonomy Curve**, then inspect the **Ink Density vs Fidelity Tradeoff** scatter.

**50 to 60 seconds:** Press **Run In-Page Checks** in **Deterministic Self-Tests**, then use **Verify Digest**, **Tamper Demo**, and the JSON/CSV/Markdown export buttons in **Audited Hardware Proof Brief**. Finish with **Copy .liquid Markup** or **Download .liquid File** after choosing `full`, `half_horizontal`, `half_vertical`, or `quadrant` in the native Liquid exporter.

## Inspiration

TRMNL devices are most interesting when they can be self-hosted, but the gap between a web page and a 1-bit e-paper frame is easy to underestimate. Layouts that look fine on a laptop can become muddy after error diffusion, refresh behavior affects battery life, and firmware expects precise BYOS responses. TRMNL-Horizon was built to make those hardware constraints visible before a frame reaches the device.

## What it does

- Implements the TRMNL BYOS device protocol with `GET /api/setup`, `GET /api/display`, `POST /api/log`, bitmap streaming, and Liquid template export endpoints.
- Renders four built-in 800x480 screen presets: Corridor Dispatch, Orbital Ephemeris, Lab Bench Telemetry, and Rhythm Almanac.
- Provides Atkinson, Floyd-Steinberg, Bayer 4x4, Bayer 8x8, threshold, and 2-bit grayscale preview paths, with exact 48,062-byte 1-bit BMP generation and browser-side PNG export.
- Estimates ESP32-C3 power use from refresh interval, battery voltage, pack capacity, Wi-Fi RSSI, deep-sleep current, and active wake bursts.
- Compares sixteen screen-and-dither combinations with ink coverage, horizontal run length, RLE compressibility, byte entropy, midtone PSNR, SSIM-like fidelity, and BMP size checks.
- Exports native TRMNL Liquid markup in full, half-horizontal, half-vertical, and quadrant layouts.
- Produces SHA-256-audited JSON, CSV, and Markdown proof briefs, plus in-page deterministic self-tests and a fail-closed `#thlab=` state bookmark codec.

## How we built it

The project uses zero npm runtime dependencies. `trmnl_engine.js` is a universal JavaScript module containing the framebuffer, dithering kernels, BMP and PNG encoders, screen renderers, Liquid templates, battery model, and BYOS request handlers. `server.js` exposes those handlers through a small Node HTTP server with a strict static-file allowlist.

The browser workbench uses `app.js`, Canvas, and SVG rather than a framework. `epaper-lab.js` adds the comparator matrix, battery-frontier model, fidelity scatter, canonical JSON, pure JavaScript SHA-256, CSV injection protection, digest verification, tamper demonstration, and bookmark codec. The same modules run in Node tests and in the browser so the displayed evidence and the tested logic stay aligned.

## Challenges

The first challenge was byte-level correctness. A TRMNL-ready monochrome BMP is not just an image preview: it needs the exact file header, DIB header, palette, row packing, and 48,000 packed pixel bytes expected for an 800x480 1-bit frame. The implementation verifies that size directly.

The second challenge was fidelity measurement. Different dithering kernels produce different ink density, compressibility, and midtone structure. The comparator matrix uses real rendered frames and multiple metrics rather than relying on subjective screenshots.

The third challenge was trust. A self-hosted device server touches firmware-facing endpoints, user-provided image data, generated exports, and shareable state. The project uses strict protocol parsing, static-file allowlisting, fail-closed state decoding, formula-safe CSV escaping, canonical digests, and explicit documentation of the unauthenticated trusted-LAN deployment model.

## Accomplishments

- Built a complete zero-dependency BYOS server and hardware workbench without hiding the framebuffer pipeline behind a service.
- Implemented four distinct native screen suites and sixteen Liquid templates under `plugins/`.
- Generated exact 48,062-byte 1-bit BMP output in both browser and server contexts.
- Added quantitative dither-quality comparison, battery autonomy visualization, digest-audited proof exports, and deterministic in-page checks.
- Documented the trusted-LAN security model plainly instead of implying that the unauthenticated BYOS endpoints are safe for public exposure.
- Maintained a 393-test repository verification suite covering engine behavior, HTTP integration, lab security, codecs, static accessibility, print rules, and hardening regressions.

## What we learned

E-paper design is a systems problem. Visual layout, bit packing, error diffusion, refresh waveform behavior, battery chemistry, Wi-Fi signal strength, firmware headers, and server trust boundaries all affect the final result. We also learned that hardware-adjacent demos become much more convincing when the UI exposes measurements and failure modes instead of only showing a polished frame.

## What's next

Next steps are real device capture logs from additional TRMNL firmware revisions, optional authentication layers for deployments beyond a trusted LAN, more screen-presets, image preprocessing controls, partial-refresh modeling, 4-bit grayscale research for newer panels, signed audit bundles, and a small companion CLI for batch-rendered BMP and Liquid output.

## Verification

Exact repository test command:

```sh
node --test
```

Equivalent npm command:

```sh
npm test
```

The README documents the same `node --test` verification command. Start the local BYOS server and workbench with:

```sh
node server.js
```

## Assistance disclosure

Machine-assisted pair-programming tools contributed to implementation review, hardening ideas, documentation structure, and presentation polish. The maintainer checked the protocol behavior, numerical claims, security notes, and repository verification evidence and remains responsible for the submitted work.

## Safety and deployment note

The BYOS endpoints intentionally mirror the official unauthenticated trusted-LAN model described in the README. Run the server on localhost or a trusted network only, and do not expose it directly to untrusted networks.
