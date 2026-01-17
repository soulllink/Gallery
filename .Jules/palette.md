## 2024-05-22 - Slider Accessibility and svelte-check Limitations
**Learning:** `svelte-check` does not always flag `input` elements wrapped in `label` tags as missing accessible names if the label contains *only* an icon and no text. This can lead to a false sense of security regarding accessibility.
**Action:** Always manually verify or use screen reader tools (or `aria-label` explicitly) for inputs that rely solely on icons for visual labeling. Sliders (`input[type="range"]`) are a common culprit here.

## 2024-05-22 - Keyboard Shortcuts and Screen Readers
**Learning:** Hiding keyboard shortcut hints (`aria-hidden="true"`) cleans up the UI for screen reader users who might be overwhelmed by "Tab" traversing non-interactive elements, but it also hides the information.
**Action:** In the future, ensure keyboard shortcuts are documented in a way that is accessible, perhaps in a dedicated "Help" or "Settings" modal that is fully accessible, rather than relying on on-screen visual hints alone.
