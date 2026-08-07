# Project Instructions

## React Component Organization

Organize React UI by route page first, then by page section, then by section-owned component.

- Route-level pages live under `src/pages/<PageName>/<PageName>.tsx`.
- Each page splits major screen regions into `sections/<SectionName>/<SectionName>.tsx`.
- Each section splits owned subcomponents into `components/<ComponentName>/<ComponentName>.tsx`.
- Do not use generic `index.ts` or `index.tsx` entry files for pages, sections, or components. Use distinct file names that match the page, section, or component so it is easy to jump between files.
- Component-owned types go in a nearby `types.ts`.
- Component-owned constants go in a nearby `constants.ts` or `constants.tsx` when JSX values are required.
- Do not create empty `types.ts` or `constants.ts` files.
- Keep stable shared primitives in `src/components` when they are reused across pages, such as buttons, selects, modals, grids, tiles, and navigation.
- Keep visual behavior stable during organization-only refactors.
- Prefer existing relative import style; do not introduce path aliases unless the project explicitly adopts them.

## Tests

- Keep all tests under `src/test`.
- Do not place `*.test.ts` or `*.test.tsx` files beside production components.
- Name test files so they clearly map back to the production component, page, section, or helper they cover.

## Verification

After making any code changes, run:

- `npm run build`
- `npm run lint`
- `npm test`

When coverage-related files or test coverage expectations change, also run `npm run test:coverage`.
