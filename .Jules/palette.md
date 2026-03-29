## 2025-01-01 - Icon-Only Controls Pattern
**Learning:** The application heavily relies on icon-only buttons and sliders. Svelte 5 check doesn't flag missing labels on range inputs.
**Action:** Systematically audit all `input[type="range"]` and icon buttons for `aria-label`. Convert interactive `div`s to `<button>` elements, ensuring `padding: 0` is added to preserve layout.
