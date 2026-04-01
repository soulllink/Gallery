## 2024-05-23 - Accessibility in OverlayControls
**Learning:** `svelte-check` does not flag inputs inside labels that only contain SVG icons (no text). This leads to inaccessible form controls for screen readers.
**Action:** Manually verify all icon-only form controls (inputs, buttons) have `aria-label` or `aria-labelledby`.
