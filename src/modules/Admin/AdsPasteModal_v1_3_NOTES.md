# AdsPasteModal v1.3 — Branding & FX

Based on AdsPasteModal v1.2.

## Added
- Logo upload in the builder (PNG/JPG/WebP/SVG), maximum 2 MB.
- Logo preview, remove logo control, corner placement (top-left, top-right, bottom-left, bottom-right), and size slider.
- Logo data is embedded in generated banner HTML, so the TV player does not need a separate logo file.
- Four new background FX: Aurora, Scanlines, Pulse Glow, Meteor.
- Three new entrance transitions: Blur In, Elastic In, Drop In.
- Live preview replays when logo placement/size or effects/transition are changed.

## Validation
- TypeScript syntax check via `tsc` produced no syntax/type errors other than the expected unresolved `react` module due to project dependencies not being installed in this standalone environment.
- Full application build was not run; this file should be tested within the host app.
