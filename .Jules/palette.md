## 2024-05-22 - Accessibility Gaps in Svelte Check
**Learning:** `svelte-check` considers an input accessible if it's wrapped in a `<label>`, even if that label only contains an SVG icon and no text content. This leads to false positives where controls appear accessible but have no accessible name for screen readers.
**Action:** Always manually verify accessible names for icon-only inputs/buttons, even if the linter passes. Use `aria-label` on the input itself or `span.sr-only` text within the label.
