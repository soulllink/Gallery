## 2024-05-22 - Accessible Labels for Overlay Controls
**Learning:** Svelte's `svelte-check` does not always catch missing accessible names for inputs when they are wrapped in a `<label>` that only contains an SVG icon. Screen readers will read the generic role (e.g., "slider") but not its purpose.
**Action:** Always verify that input elements, especially sliders and icon-only buttons, have explicit `aria-label` attributes, even if they are wrapped in a `<label>`. Use Playwright scripts to inspect the accessibility tree to confirm accessible names are correctly resolved.
