## 2025-05-27 - Centralized Controls Accessibility
**Learning:** `svelte-check` does not flag missing `aria-label` on input elements wrapped in `<label>` tags that contain only icons. This pattern is common in slider controls where visual design uses icons but lacks text labels.
**Action:** Manually audit all range inputs and icon-only buttons for `aria-label`, even if they are wrapped in a `<label>` element.
