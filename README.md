# TDB Meal Coupons

A web app for pre-ordering vegetarian meal coupons at a temple board's pilgrim centres. Pilgrims pick a centre, add meals to a cart and place an order for a date. They can find their orders again under My orders. Dining hall staff look up orders, mark them as collected and cancel them.

Built with React, TypeScript (strict) and Vite. There is no backend: a mock API inside the app imitates a slow, sometimes failing network.

## Status

| Problem | What it adds | Status | PR |
|---|---|---|---|
| Setup | Vite project, tests, CI | Done | On `main` |
| P1 | Meals list | Merged | [#1](https://github.com/AJNAS67/tdb-meals-frontend/pull/1) |
| P2 | Cart and order form | Merged | [#2](https://github.com/AJNAS67/tdb-meals-frontend/pull/2) |
| P3 | Order confirmation | Merged | [#3](https://github.com/AJNAS67/tdb-meals-frontend/pull/3) |
| P4 | Orders list | Merged | [#4](https://github.com/AJNAS67/tdb-meals-frontend/pull/4) |
| P5 | Mobile and accessibility | Done | [#5](https://github.com/AJNAS67/tdb-meals-frontend/pull/5) |

## Run it

Needs Node 22.13 or later in the 22.x line, or Node 24 and above.

```bash
npm install
npm run dev
```

| Command | Does |
|---|---|
| `npm run build` | Type-checks and builds for production |
| `npm test` | Unit and component tests |
| `npm run test:e2e` | Browser tests: 360 px layout, keyboard, accessibility, animations. Needs Google Chrome installed |
| `npm run lint` | Lint checks |

## Mock API

Each call takes 200–1000 ms and fails 10% of the time. To change the failure rate, create `.env.local` and restart the dev server:

```bash
# 0 = never fail, 1 = always fail
VITE_MOCK_FAILURE_RATE=0
```

To change it without restarting, run `configureMockApi({ failureRate: 1 })` in the browser console (dev server only).

New orders survive a refresh and are lost when the tab closes. Collecting or cancelling one of the 50 demo orders is undone by a refresh. The cart is saved in the browser and stays.

## Structure

```text
src/
  app/          routes, providers, page layout
  api/          mock API and its types
  components/   reusable UI
  features/     meals, cart, checkout, orders, myOrders
  lib/          money, date and phone helpers
  test/         test setup
e2e/            browser tests
```

Screens use only `src/api/index.ts`, so a real backend can replace the mock without changing them.

## Key decisions

- **No duplicate orders:** each order request carries a unique key, and the API returns the existing order if it sees the key again.
- **A centre is already chosen:** the page opens with the centre from the URL, then the cart's, then the first one.
- **One centre per cart:** dining halls belong to a centre. The app asks before replacing a cart from another centre.
- **Dates use Indian time:** "not in the past" is checked against today's date in India.
- **My orders without a login:** the device remembers a random key for each order it placed, and the API returns only the orders with those keys.
- **User and staff sides:** a switch in the header changes sides, and each side shows only its own links. It is not a login.
- **Collected once:** staff mark an order when the meals are handed out. It then cannot be collected again or cancelled, and an order for a later date cannot be collected yet.
- **Filters live in the URL:** the orders page keeps its filters and page number after a refresh.
- **Accessible by test:** browser tests place an order with the keyboard alone and check contrast, labels and sideways scrolling at 360 px and on desktop.
- **Motion with a purpose:** content appears from the top down and skeletons hold its place, so nothing jumps. All of it respects the device's reduced motion setting.
- **Out of scope:** payment and staff login.

The reasons, assumptions and phases are in [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md).
