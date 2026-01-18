## 2024-05-22 - [Hidden Labels on Sliders]
**Learning:** I discovered that sliders wrapped in `<label>` tags with only icon SVGs inside (and text labels as siblings outside) are technically associated but lack an accessible name for screen readers.
**Action:** When using icon-based inputs, always ensure the input element itself has a descriptive `aria-label` attribute, even if wrapped in a label.
