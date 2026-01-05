# Palette's Journal

## 2024-05-22 - Icon-Only Controls Pattern
**Learning:** The application heavily relies on icon-only controls for sliders and buttons without visible text labels. While this creates a clean UI, it significantly hampers accessibility for screen reader users and usability for new users who must guess icons' meanings.
**Action:** Always ensure icon-only controls have `aria-label` for screen readers and `title` attributes for mouse users. For sliders specifically, ensuring the `input` element has an accessible name is critical since the visible "label" might just be an icon.
