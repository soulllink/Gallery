## 2024-05-23 - Accessibility Patterns
**Learning:** Icon-only buttons are common in this app (OverlayControls) and lack ARIA labels.
**Action:** When adding or modifying icon-only buttons, always add `aria-label` or `title` (which the current code uses, but `aria-label` is better for screen readers) and ensure svg icons are `aria-hidden`.
