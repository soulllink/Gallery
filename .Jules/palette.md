## 2025-05-15 - Icon-Only Controls Pattern
**Learning:** This app frequently uses icon-only buttons and sliders where the label text is replaced by an SVG icon. While visually clean, `svelte-check` does not flag the missing accessible names for these inputs, even when they are wrapped in a `<label>` tag (because the label only contains an icon).
**Action:** Always manually check or use screen reader testing for icon-based controls in this codebase. Add `aria-label` directly to the `button` or `input` element to ensure accessibility without breaking the visual design.
