## 2024-10-24 - Icon-only Controls Accessibility
**Learning:** The `OverlayControls` component relies heavily on icons and sliders without visible text labels, creating a barrier for screen reader users.
**Action:** proactively check for `aria-label` on inputs and buttons that lack visible text in HUD-style overlays.
