## 2024-05-23 - Hidden Accessibility Gaps in Sliders
**Learning:** Svelte's accessibility check considers inputs wrapped in a label as 'labeled' even if the label contains only an unlabelled SVG. This leaves screen reader users with no context for sliders.
**Action:** Always manually verify 'icon-only' form controls and explicitly add 'aria-label' to the input and 'aria-hidden=true' to the decorative icon.
