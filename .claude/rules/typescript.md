---
paths:
  - "**/*.ts"
  - "**/*.tsx"
---

# TypeScript and React

- Shared UI is stareSDK (`@kineticlogic/staresdk`). Use its component before building one. Never
  add or change a shared component in an app repo; if none fits, ask first.
- Style with stareSDK design tokens, never hardcoded colors or fonts. Map and data-viz colors stay
  the same in every theme; never `getComputedStyle` in a render path.
- API calls go through the project's one typed client, never raw `fetch` or path literals.
- Field and control help goes in stareSDK's `InfoTip`, never a visible paragraph.
- Icons come only from `react-icons/tb` (Tabler); check the name exists.
- Tables are neutral grey: headers use weight, uppercase and a bottom border, never brand color.
- Animate only transform, opacity and filter.
- A component is one named hook per concern plus named subcomponents. Shared values go in one
  context object, not drilled props.
- One `<Component>.test.tsx` per component, a `describe` per behaviour, mocks and helpers once at
  the top.
- A failure that loses nothing is `.catch(ignoreError('<reason>'))` from `src/lib/log.ts`; a failed
  user action shows an error toast.
