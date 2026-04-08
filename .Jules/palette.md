## 2024-05-21 - Accessibility Linting Gaps
**Learning:** `svelte-check` misses missing accessible names for inputs nested in labels that contain only icons (SVGs).
**Action:** Always manually verify or write Playwright scripts to check `get_by_label` for icon-only inputs/sliders.
