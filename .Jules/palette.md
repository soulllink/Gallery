## 2024-05-22 - Accessibility Blindspot in Component Structure
**Learning:** `svelte-check` may fail to detect missing accessible names for inputs when they are nested within a `<label>` element that contains only icons (SVGs) and no text content. The presence of the `<label>` tag satisfies some automated checks, but without `aria-label` or visible text, it remains inaccessible to screen readers.
**Action:** Manually verify that all icon-only inputs/buttons (especially sliders and toggles) have an explicit `aria-label`, even if they are wrapped in a `<label>` or have a `title` attribute.
