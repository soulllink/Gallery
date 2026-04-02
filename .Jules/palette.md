## 2024-05-23 - Accessibility of Icon-only Buttons
**Learning:** `title` attributes on buttons are often insufficient for screen reader users as they may not be announced reliably or at all, especially for keyboard-only users who don't hover. `aria-label` provides a robust, accessible name that is consistently announced.
**Action:** Always add `aria-label` to icon-only buttons, even if a `title` is present. Ensure the label is descriptive of the action.

## 2024-05-23 - Slider Accessibility
**Learning:** Sliders (`input[type="range"]`) wrapped in labels that only contain icons are not accessible. The icon is decorative or visual context, but the screen reader needs a text label.
**Action:** Add `aria-label` directly to the `input` element to describe the value being adjusted (e.g., "Brightness", "Volume").
