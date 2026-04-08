## 2026-01-03 - [Accessibility Improvements]
**Learning:** Icon-only buttons and sliders wrapped in labels with only SVGs are invisible to screen readers without explicit `aria-label` attributes. Titles provide tooltips for mouse users but are insufficient for accessibility.
**Action:** Always add `aria-label` to icon-only buttons and input elements that lack visible text labels.
