## 2026-02-04 - Icon-Only Button Accessibility
**Learning:** The application heavily relies on `title` attributes for icon-only buttons in `OverlayControls`. While `title` provides a tooltip, it is often insufficient for screen readers or touch interfaces compared to `aria-label`. `svelte-check` does not flag this as an error.
**Action:** Always verify icon-only buttons have explicit `aria-label` attributes, even if they have a `title`.
