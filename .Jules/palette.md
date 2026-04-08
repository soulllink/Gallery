## 2024-05-23 - Accessibility Improvements
**Learning:** Many icon-only buttons and range inputs in Svelte components were missing `aria-label` attributes, making them inaccessible to screen readers.
**Action:** Systematically add `aria-label` to all interactive elements that do not have visible text labels. Specifically, target `button` elements with icons and `input[type="range"]` elements.
