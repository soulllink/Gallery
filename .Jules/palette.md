## 2025-01-28 - Hidden Label Issue
**Learning:** `svelte-check` does not report accessibility errors for inputs nested within `<label>` tags that contain only icons/SVGs and no text. This creates a false sense of security regarding accessibility.
**Action:** Manually inspect all icon-only form controls (sliders, toggles) to ensure they have explicit `aria-label` attributes, even if they are wrapped in a `<label>`.
