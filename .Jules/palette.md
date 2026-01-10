# 2025-01-29 - Icon-Only Controls Need Accessible Names

**Learning:** Svelte's `svelte-check` does not always flag `input` elements inside `label`s as inaccessible even if the label contains only an icon (SVG) and no text. This can lead to "visually labeled" but "screen reader invisible" controls.

**Action:** When using icon-based controls, always ensure there is an `aria-label` on the input itself, or a visually hidden text span inside the label. For `input type="range"`, `aria-label` on the input is the most direct solution.
