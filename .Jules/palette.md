## 2024-05-23 - Icon-Only Buttons and Sliders
**Learning:** The application heavily relies on icon-only buttons and sliders in `OverlayControls` which lacked accessible names (`aria-label`). Visual tooltips (`title`) were present but insufficient for screen readers.
**Action:** When adding new controls, always ensure `aria-label` is included for icon-only elements and inputs where the label is not textually associated.
