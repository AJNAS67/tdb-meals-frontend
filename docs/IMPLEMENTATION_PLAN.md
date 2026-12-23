# TDB Meal Coupons: implementation plan

A vegetarian meal coupon pre-order app for a temple board. Pilgrims choose a centre, add meals to a cart and place an order. Dining hall staff look up orders, mark them as collected and cancel them. There is no real backend; a mock API runs inside the app.

The work is one setup phase and five problems (P1 to P5). Each problem is one branch, one PR, one review and one merge, in order.

**How to use this file:** find the first phase with unchecked tasks, do only that phase, and tick tasks in the same branch as the code. If a decision changes, update it here in that PR.

## Requirements and where they are met

| # | Acceptance criterion from the brief | Phase | Proved by |
|---|---|---|---|
| 1 | Typing "lun" shows Veg Lunch Thali and hides the rest | P1 | Component test |
| 2 | A failed load shows an error with a way to try again | P1 | Component test |
| 3 | At least one automated test | P1 | Test suite |
| 4 | 2 × ₹60 and 1 × ₹40 shows ₹160 | P2 | Component test |
| 5 | A message next to each invalid field | P2 | Component test |
| 6 | Refreshing the page keeps the cart | P2 | Store test, browser check |
| 7 | Double-clicking Place order creates one order | P3 | Component test, API test |
| 8 | After a failure, cart and form are unchanged and a retry works | P3 | Component test |
| 9 | Status filter shows only matches and returns to page 1 | P4 | Component test |
| 10 | Refreshing keeps the filters and page | P4 | Component test from a URL |
| 11 | A cancelled order shows as cancelled without a reload | P4 | Component test |
| 12 | No horizontal scrolling at 360 px | P5 | Playwright |
| 13 | The flow is done without a mouse | P5 | Playwright, written walkthrough |
| 14 | Tests find form fields by their labels | P2, P5 | `getByLabelText` / `getByRole` |

Mock API rules: every call returns a Promise after 200–1000 ms; 10% fail by default; at least 2 centres with 8–10 meals and 2 halls each; about 50 orders.

## Stack

Versions are pinned. ESLint stays on 9 because `eslint-plugin-jsx-a11y` does not support 10. The newest `react-router` 8 and `jsdom` 31 need a newer Node than 22.14, and `typescript-eslint` does not support TypeScript 7.

| Need | Choice | Why |
|---|---|---|
| Build | Vite 8, React 19, TypeScript 5.9 strict | Required by the brief |
| Styling | Tailwind CSS 4 (`@tailwindcss/vite`) | Design tokens in one CSS file |
| Routing | `react-router` 7.17 | Filters and page live in the URL |
| Server data | TanStack Query 5 | Loading, error, retry and caching |
| Cart | Zustand 5 with `persist` | Small, survives refresh |
| Forms | React Hook Form 7 + Zod 4 | Field errors, one schema |
| Animation | Motion 15 (`LazyMotion`, `m`) | Content that appears in order, and exits |
| Unit tests | Vitest 5, React Testing Library, jsdom 29 | Preferred by the brief |
| Browser tests | Playwright + axe | jsdom cannot measure layout or contrast |

## Architecture

```text
src/
  app/          router, providers, AppLayout
  api/          mock API: types, config, network, seed, db, functions, errors
  components/   reusable UI with no business logic
  features/     meals/  cart/  checkout/  orders/  myOrders/
  lib/          money, dates, phone
  test/         setup, renderApp helper
e2e/            Playwright
```

- Imports go one way: `app → features → components / lib / api`. Components never import features.
- Screens import only `src/api/index.ts`, so a real backend can replace the mock without screen changes.
- State has one home each: server data in Query, cart in Zustand, form in React Hook Form, filters and centre in the URL.

**Routes:** `/?centre=` meals, `/cart` cart and form, `/confirmation`, `/my-orders`, `/orders?date=&status=&phone=&page=`.

**Reusable components** (built in the first phase that needs them):

| Component | Built | Reused |
|---|---|---|
| `Button`, `TextField`, `SelectField` | P1 | P2, P4 |
| `QuerySection` (loading, error + Try again, empty) | P1 | P2, P4 |
| `Field` (label, hint and linked error) | P2 | Every text and select field |
| `QuantityStepper` | P2 | Cart |
| `ConfirmDialog` (native `<dialog>`) | P2 | P4 |
| `Alert` | P3 | `QuerySection`, P4 |
| `Pagination` | P4 | Orders |
| `PageHeading` (heading, tab title, focus target) | P5 | Every page |
| `DateField` (typed date plus `CalendarDialog`) | After P5 | Order form, order filters |
| `ButtonLink`, `icons` | UI refresh | Header, cart, confirmation, my orders |
| `Reveal`, `RevealItem` (fade in and slide up, in order) | Motion | Every page and list |
| `Skeleton` shapes, `EmptyState` | Motion | Every `QuerySection`; cart, my orders |

## Design

Mobile first at 360 px, one column; from 1024 px, cart and form sit side by side. Touch targets are at least 44 px. System fonts. Contrast ratios below are calculated:

| Token | Value | Contrast |
|---|---|---|
| Text on background | `#1C1917` on `#FFFBF5` | 16.96 |
| Muted text | `#57534E` on `#FFFBF5` | 7.40 |
| Primary button | white on `#8A3310` | 8.20 |
| Primary on soft panel | `#8A3310` on `#FCEFE4` | 7.26 |
| Muted text on soft panel | `#57534E` on `#FCEFE4` | 6.76 |
| Input border | `#857B72` on white | 4.14 (needs 3) |
| Error | `#B42318` on `#FEF3F2` | 6.05 |
| Success | `#166534` on `#F0FDF4` | 6.81 |
| Focus ring | `#1D4ED8` on `#FFFBF5` | 6.50 |

The focus ring needs a 2 px gap, because blue directly against the primary button is only 1.22. Status is always shown as text, never colour alone.

```text
Meals (360 px)              Cart and order form
+------------------------+  +------------------------+
| TDB Meals      Cart (3)|  | Your cart              |
| Centre  [Pamba      v] |  | Veg Lunch Thali   ₹120 |
| Search  [lun         ] |  | ₹60 each  [-] 2 [+]    |
| 1 meal found           |  | Remove                 |
| Veg Lunch Thali    ₹60 |  | Total             ₹160 |
|            [Add]       |  | Name / Phone           |
+------------------------+  | Dining hall / Date     |
| 3 items ₹160 View cart |  | [ Place order        ] |
+------------------------+  +------------------------+
```

## Phases

Each of P1 to P5: pull main, branch, small commits, checks pass, PR, line comment addressed, merge.

### Phase 0: setup (on main, the only direct commits)

- [x] Vite React TS project, strict mode plus `noUncheckedIndexedAccess`, Tailwind tokens, ESLint with `jsx-a11y`
- [x] Vitest setup, and scripts `dev`, `build`, `lint`, `typecheck`, `test`
- [x] `.github/pull_request_template.md` with the brief's template, and a GitHub Actions workflow running lint, build and tests in parallel jobs
- [x] README, plan and CLAUDE.md committed
- [x] The repo owner creates the public repo `tdb-meals-frontend` and pushes

### P1: meals list (`feature/p1-meals-list`)

- [x] Mock network: 200–1000 ms delay, failure rate 10%, set by `VITE_MOCK_FAILURE_RATE`; `configureMockApi()` for tests and, in dev only, on `window` for live demos
- [x] Seed 2 centres, 8–10 meals each including inactive ones, 2 halls each; `getCentres`, `getMeals`
- [x] App layout, centre picker (in the URL), search, meal cards
- [x] Loading, no match, and error with Try again

**Decisions:** search ignores case and outer spaces. Inactive meals are hidden, and `createOrder` will also reject them. Automatic query retries are off, so a failure shows at once with a Try again button.

**Tests:** "lun" shows only Veg Lunch Thali; inactive meal absent; failure then retry works; no-match message.

### P2: cart and order form (`feature/p2-cart-order-form`)

- [x] Cart store holding `{ centreId, lines: [{ mealId, quantity }] }`; saved data is validated on load, so corrupt storage gives an empty cart
- [x] Add, change quantity, remove, line totals, total in rupees; `getDiningHalls`
- [x] Form with name, phone, hall and date, with a message beside each invalid field

**Decisions**
- Names and prices come from the meals query, not storage, so an old price is never shown. A meal that is no longer available is flagged and blocks ordering.
- One centre per cart, because the halls belong to a centre. Adding from another centre asks before replacing the cart.
- Quantity is 1–20 per meal. Prices are whole rupees.
- Phone is an Indian mobile: spaces, hyphens, `+91` or a leading `0` are accepted, and 10 digits are stored.
- "Today" is the date in India, worked out at submit time. Using UTC would give yesterday until 5:30 am. Today is allowed, with no upper limit.
- Form details are not saved to storage, because phones may be shared.
- The meals list has one Add button that shows how many are in the cart. Quantities are changed in the cart, so the button never disappears under the pilgrim's finger or keyboard focus.
- Until P3 merges, a valid form shows only "Details checked".

**Tests:** 2 × ₹60 + 1 × ₹40 = ₹160; cart survives remount; corrupt storage; each field error; date check at 00:30 IST.

### P3: order confirmation (`feature/p3-order-confirmation`)

- [x] `createOrder` validates everything again and calculates the total itself
- [x] Submit, pending state, failure message, confirmation page, empty the cart

**Decisions**
- Three guards against duplicates: the button is marked disabled while pending (with `aria-disabled`, so it keeps keyboard focus), a ref blocks a second tap before React re-renders, and each request carries an `idempotencyKey`. The API returns the existing order if it sees the same key again.
- A retry with the same details reuses the key; changed details get a new one. This adds a field to `createOrder`, to explain in the PR.
- No automatic retry for orders. On failure nothing is reset.
- The order is passed in navigation state, without the name and phone number, so refreshing the confirmation page keeps it. Opening that page directly goes to the meals list.
- The cart is locked while an order is being sent. A meal added from another page in that moment is cleared with the rest; keeping part of the cart would risk ordering the same meals twice.
- When the API refuses an order, its reason is shown and the meals are loaded again.
- Payment is out of scope, so the screen says "Total", not "Paid".

**Tests:** double-click creates one order (count in the mock DB); same key twice returns one order; failure keeps cart and form, then retry works; success empties the cart.

### P4: orders list (`feature/p4-orders-list`)

- [x] Seed 50 orders around today, worked out from each order's index and not random, so a refresh shows the same list
- [x] `getOrders({ date, status, phone, page })` returning items and totals; `cancelOrder`
- [x] Filters, phone search, 10 per page, cancel with confirmation

**Decisions**
- The date is the meal date, since staff look up arriving pilgrims. Statuses are Confirmed, Collected and Cancelled; only Confirmed can be cancelled.
- Filters and page live in the URL. Any filter change removes `page`; bad URL values are ignored; a page past the end shows the last page.
- All filters are applied together with Enter or the Search button, so a half-typed date or number never starts a search. Today and Clear are one-press shortcuts. Phone search matches part of a number. The number appears in the URL, a privacy trade-off to state in the PR.
- Old rows stay visible but dimmed while new ones load, with Cancel disabled on them.
- A cancellation shows only after the API confirms it. Dialog buttons read "Cancel order" and "Keep order". The dialog cannot be closed while the request runs, so a failure is always seen.
- Cards on phones and aligned rows on desktop, from one set of markup.
- The list is sorted by meal date, latest first, and is loaded again each time the page opens.
- Data is in memory, so a refresh undoes new orders and cancellations (changed in the UI refresh below). Staff login is out of scope. The README states both.

**Tests:** status filter returns to page 1; filters and page restored from the URL; cancel updates the row; failed cancel keeps the dialog open; phone search.

### P5: mobile and accessibility (`feature/p5-mobile-accessibility`)

Labels, focus styles and error links are built from P1. This phase proves and completes them.

- [x] Sticky cart bar on phones that never covers the focused item; long names wrap
- [x] Skip link, page titles, focus moved to the heading on page change
- [x] Focus kept after Remove, Try again and Cancel order, when the button pressed disappears
- [x] A failed submit focuses the first invalid field and announces the number of errors
- [x] `test:e2e` script with Playwright at 360 px and desktop: no horizontal scroll, whole order by keyboard only, axe checks including contrast
- [x] Written keyboard walkthrough in the PR; README PR links completed on this branch, after PR 5 is opened, so main gets no direct commit

**Decisions**
- Focus moves to the heading when the page changes, but not when only a filter changes.
- The cart bar is shown below 1024 px. On wider screens the cart link in the header is enough.
- Browser tests run on a separate build with random failures switched off, in the installed Google Chrome.

### After P5: dropdown and calendar style (`feature/custom-select-date-picker`)

- [x] Dropdown lists in the app's own style
- [x] A calendar in the app's own style, for the order form and the order filters

**Decisions**
- The dropdown is still a real `select`, styled with `appearance: base-select`. Keyboard, screen reader and form behaviour come from the browser. A browser without this feature shows its own list.
- The browser's calendar cannot be styled, so `CalendarDialog` replaces it. It is small enough to write and explain, so no date library was added.
- The date can still be typed, which is quicker for staff. The calendar opens from its button, with Space in the field, or with a tap on a phone.
- The calendar is a modal `dialog`, so focus stays inside and returns when it closes. It opens at its field on wide screens and in the middle on phones, where each day is still 44 px.

**Tests:** month and leap year sums; days before the first allowed day are disabled; arrow and page keys; list and calendar fit 360 px and pass axe.

### UI refresh and my orders (`feature/ui-refresh-my-orders`)

- [x] Header with a cart icon and count, and no underline; a soft panel around the centre choice; compact meal cards that show what is in the cart
- [x] `/my-orders`: the orders placed on this device, with their current status
- [x] A User / Staff switch in the header; My orders and Cart show only on the user side

**Decisions**
- The brief does not ask for my orders. It was added because the order number is needed at the dining hall and could not be found again after leaving the confirmation page.
- There is no login, so the device remembers the idempotency keys of its orders and `getOrdersByKeys` returns those orders. The keys are random; order numbers are easy to guess and would let anyone read another pilgrim's order.
- Only the keys are saved, so the status is always the one from the API. The page leaves out the name and phone number, because phones may be shared.
- The mock now keeps placed orders in session storage. Otherwise my orders would be empty after a refresh. They go when the tab closes, because they hold names and phone numbers.
- Pilgrims cannot cancel here. That stays with staff.
- The address decides the side: `/orders` is staff and every other page is user. It is not saved anywhere else, so a refresh or a shared link is always right. It replaces the staff link in the footer.
- The switch is not a login. Staff login is out of scope, so anyone can still open the staff side.

**Tests:** newest first; other devices' orders are left out; a staff cancellation shows; failure then retry; orders survive a refresh; staff see no cart or My orders; keyboard and axe checks.

### Default centre (`feature/default-centre`)

- [x] The meals page opens with a centre already chosen, so meals and prices show at once

**Decisions**
- The order is: the centre in the URL, then the centre of the cart, then the first centre. Using the cart's centre avoids being asked to replace the cart after coming back to the page.
- The default is worked out on each render and not written to the URL. The URL still holds only what the pilgrim picked, and the Back button needs no extra press.
- The risk is that a pilgrim does not notice the centre. It stays visible above the meals, and the confirmation names it.

**Tests:** no centre and an unknown centre both show the first; the cart's centre comes before the first; the URL comes before the cart.

### Motion and loading (`feature/motion-and-loading`)

- [x] Pages and lists appear from the top down; rows further down appear when they are scrolled to
- [x] Skeletons in place of loading text, and boxes for empty pages and empty results
- [x] Softer shadows, rounder controls, a sticky header from 768 px, hover and press effects
- [x] Cart, my orders and orders pages are downloaded when they are first opened

**Decisions**
- Two tools, each for one job. `Reveal` (Motion) shows content in order. CSS does the small effects: hover, press, dialogs and the cart count. CSS costs nothing to download.
- Elements take turns 0.06 s apart, at most 8 turns, so the last one starts within half a second. A row reached by scrolling does not wait.
- Pages animate in but not out. An exit would delay every page change, and focus could land on the heading of the page that is leaving.
- Only a meal removed from the cart animates out, so it is clear which one went.
- A skeleton has the size of the real content, so nothing jumps. Screen readers still hear the loading text.
- With reduced motion set on the device, everything is shown at once and nothing slides.
- Motion adds about 30 kB (gzip) and the lazy pages save about 12 kB, so the first load is 180 kB instead of 162 kB. Motion itself is not lazy: if its download failed, the content would stay invisible.
- The confirmation page is not lazy, because a failed download after placing an order would hide the order number.

**Tests:** meals appear from the top down; orders appear on scroll; layout shift below 0.1 on the meals, cart and orders pages; a removed meal leaves the cart; reduced motion shows everything at once. The other browser tests run with reduced motion, so their contrast checks see every row.

### Collecting orders (`feature/collect-orders`)

- [x] `collectOrder` in the API, and Mark collected on the orders page

**Decisions**
- The Collected status and its filter existed since P4, but nothing could set it. An order stayed Confirmed after the meals were handed out, so its number could be used twice and it could still be cancelled.
- Only a confirmed order can be collected. A collected order is final: it cannot be collected again or cancelled.
- The button shows only when the meal date is today or earlier, and the API checks the date again. Past dates are allowed, because staff may record a collection late.
- It asks first, in the same dialog as Cancel order, because there is no undo and the two buttons are next to each other.
- An order is collected as a whole. Handing out part of an order is out of scope.
- Collecting and cancelling share one mutation, `useChangeOrder`, because both replace one order in the list.

**Tests:** collect updates the row and removes its buttons; a later date has no button and the API refuses it; a cancelled order is refused; a collected order cannot be cancelled; failure then retry; keyboard and axe checks.

## PR workflow

Claude writes the code, commits and PR text, and reviews the full diff. The repo owner reads the diff, pushes, opens the PR, posts at least one line comment, and merges on github.com. Claude then fixes the point or drafts the reply. Comments must come from the real review. Real AI corrections go in the log below.

## Verification

- **Every phase:** `npm run lint`, `npm run build` and `npm test` run at the same time, then a manual check in the browser with the failure rate at 0, 1 and the default.
- **Before submission:** clone the public repo fresh, run `npm ci`, build, tests and Playwright, then go through the brief's checklist.

## If time is short

Drop in this order: GitHub Actions, Playwright (use the written keyboard walkthrough and a manual 360 px check), desktop side-by-side layout, dimmed rows while loading. Never drop acceptance criteria, the idempotency key, PR assumptions or line comments.

## AI correction log

Add a row only when something really happened. This is used in the walkthrough.

| Phase | What the AI produced | What was wrong | What we changed |
|---|---|---|---|
| Setup | Pinned Vitest 4 | npm 10 crashed while installing it | Moved to Vitest 5, which installs with npm 10 |
| P1 | Named both the centre section and its dropdown "Pilgrim centre" | Screen readers would hear the name twice, and tests found two matches | Renamed the section "Centre choice" |
| P1, fixed in P2 | `QuerySection` showed the error box whenever a query had failed | A failed background refresh hid meals that were already loaded | Loaded data now stays on screen, with a test |
| P2 | Saved the cart without watching for changes from other tabs | An old tab overwrote the cart: 3 meals added, 1 kept | Each tab now loads the cart when another tab changes it, with a test |
| P3 | Emptied the cart as soon as navigation finished | "Your cart is empty" flashed up before the confirmation appeared | The confirmation is now drawn first (`flushSync`) |
| P3 | A test checked the "Placing order…" state during a 50 ms delay | It passed or failed depending on how busy the machine was | The order now stays pending for the whole test |
| P4 | The Clear button only removed filters from the URL | Text that was typed but not searched for stayed in the form | Clear now also empties the form, with a test |
| P5 | Meal cards in a grid without a fixed column rule | A very long meal name made the page 344 px too wide on a phone | The grids now have `grid-cols-1`, and long words wrap everywhere, with a browser test |
| UI refresh | Gave the cart link the hidden label "Cart (3)" while the screen shows "Cart 3" | Voice control users say what they see, and axe reported the mismatch | The visible text is now the link's name |
