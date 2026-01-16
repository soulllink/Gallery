## 2024-05-23 - Accessibility of Image Adjustment Sliders
**Learning:** Range inputs wrapped in `<label>` tags with only SVG icons as content are invisible to screen readers. The `label` association works technically, but provides no accessible name because the SVG is decorative/unlabeled.
**Action:** Always add `aria-label` directly to the `<input type="range">` when the visual label is an icon. This ensures users know what parameter (Brightness, Contrast, etc.) they are adjusting.

## 2024-05-23 - Symbolic Button Labels
**Learning:** Buttons with symbolic text content like "↔" or "↕" are ambiguous to screen readers (read as "Left Right Arrow").
**Action:** Use `aria-label` to provide the functional name (e.g., "Fit Horizontal") while keeping the visual symbol for sighted users.
