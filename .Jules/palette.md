## 2024-05-23 - Accessibility of Image Controls
**Learning:** Svelte's `svelte-check` does not flag inputs wrapped in labels as missing accessible names, even if the label contains only an icon and no text. This can lead to sliders (like brightness/contrast) being announced only as "slider" with a value, leaving screen reader users guessing their function.
**Action:** Always manually verify that icon-only `label` + `input` combinations include an `aria-label` on the input element describing the control (e.g., `aria-label="Brightness"`).
