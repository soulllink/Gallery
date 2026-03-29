## 2024-05-23 - Accessibility in Custom UI Components
**Learning:** Custom UI components like icon-only sliders and buttons often lack implicit accessible names, which automated tools like `svelte-check` may not flag if they are wrapped in a `label` element (even if that label has no text).
**Action:** Always manually verify or use Playwright locators to check for `aria-label` on inputs and buttons that rely on visual icons for meaning.
