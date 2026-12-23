# TDB Meal Coupons: working rules

Read `docs/IMPLEMENTATION_PLAN.md` before any work. Do the first phase with unchecked tasks, and only that phase. Tick tasks as they are finished and verified.

## Roles

Check each phase from all four roles before calling it done.

| Role | Responsible for |
|---|---|
| UI/UX designer | 360 px first, clear wording, loading / empty / error states, contrast, 44 px touch targets |
| React developer | Small typed components, hooks, forms, meaningful tests |
| Architect | Folder boundaries, state ownership, API contract, no needless dependencies |
| Reviewer | Reads the full diff for bugs, edge cases and unmet acceptance criteria |

## Code rules

- TypeScript strict. No `any`, no `@ts-ignore`, and no `as` where a check is possible.
- Imports go one way: `app → features → components / lib / api`. `components/` holds no business logic.
- Screens import the API only from `src/api/index.ts`.
- Server data lives in TanStack Query, the cart in Zustand, form values in React Hook Form, filters and centre in the URL. Never copy one into another.
- Extend an existing component before adding a new one. Do not build an abstraction before its second use, apart from the shared components listed in the plan.
- Validate data from outside the types with Zod: local storage, URL and navigation state.
- Format money and dates only through `src/lib`. Dates are `YYYY-MM-DD` strings in Indian time; never use `toISOString()` to get today.
- Every query shows loading, error with Try again, and empty states.
- Use design tokens, not raw colours in components.
- The repo owner must be able to explain every file. Prefer plain code over clever code.

## Accessibility rules

- Every field has a visible label; its error is linked with `aria-describedby`.
- Use native elements first: `button`, `select`, `dialog`.
- Focus is always visible, and never lost when the focused element disappears.
- Never show status by colour alone.

## Testing rules

- Test what the user sees. Find elements by role or label, not by test id or class.
- Set the mock API's delay and failure rate to 0 in tests, and the failure rate to 1 to test failures. No test may depend on chance.
- Every acceptance criterion has a test named after it.

## Git rules

- After Phase 0, never commit to `main`.
- Branches: `feature/p1-meals-list`, `feature/p2-cart-order-form`, `feature/p3-order-confirmation`, `feature/p4-orders-list`, `feature/p5-mobile-accessibility`, each from the latest `main`.
- Small commits with a clear message such as `Add meal search`. Never `fix`, `changes`, `wip` or `final`.
- The repo owner pushes, opens PRs, posts line comments and merges in the browser. Claude prepares the PR text and drafts replies.
- PR text uses these headings: Problem, Assumptions, Decisions & trade-offs, How to test.
- Log real AI mistakes and their corrections in the plan. Never invent review comments or log entries.

## Before a phase is done

Run at the same time: `npm run lint`, `npm run build`, `npm test`. From P5 also run `npm run test:e2e`. Then check the screen in a browser with the failure rate at 0, 1 and the default. Report any failure as it is.
