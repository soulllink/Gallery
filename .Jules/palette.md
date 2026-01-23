## 2024-05-22 - Interactive Elements Implementation
**Learning:** The codebase frequently implements interactive elements (dropdown items, filter toggles) as `div`s with click handlers. This causes accessibility warnings in `svelte-check`.
**Action:** When touching these components, convert them to `<button type="button">` with appropriate styling (resetting default button styles) to satisfy accessibility requirements without altering the visual design. Use `tabindex="-1"` if the keyboard navigation is managed by a parent or sibling input.
**Note:** When converting to `<button>`, remove explicit `on:keydown` handlers for Enter/Space that were necessary for `div`s, as native buttons handle these automatically. Keeping them causes double-firing of events.
