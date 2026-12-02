# Servio web

A responsive restaurant frontend built with React, TypeScript, Vite, Tailwind CSS, Material UI, TanStack Query, Axios, Zod, and Recharts.

## Run locally

Requires Node.js 22.12+ (Node 24 recommended) and Yarn 1.x. From this folder:

```sh
yarn install
```

Copy `.env.example` to `.env`, set `API_TARGET` to the NestJS server address, and choose `VITE_CURRENCY` / `VITE_LOCALE` for your restaurant. The defaults are `http://localhost:3000`, `USD`, and `en-US`.

```sh
yarn dev
```

Open <http://localhost:5173>. Start the existing NestJS API separately. There is no demo-data fallback: unavailable API responses show an error and retry control.

## Pages and access

| Route            | Access          | Features                                                                                                   |
| ---------------- | --------------- | ---------------------------------------------------------------------------------------------------------- |
| `/` or `/menu`   | Public          | Live menu, search, price sorting, mobile layout                                                            |
| `/login`         | Public          | Validated email/password sign-in                                                                           |
| `/app/dashboard` | Admin           | 7/30/90-day order metrics, period comparisons, daily value/count chart, item popularity, recent orders     |
| `/app/menu`      | Admin           | Create, edit, search, sort, and delete menu items                                                          |
| `/app/orders`    | Admin and staff | Create orders with quantities, view saved items, update completion, search/filter/sort, CSV export, delete |

Staff are redirected to orders when navigating directly to admin URLs. Roles come from the API-issued access cookie; there is no user-selectable role. Accounts and administrator provisioning remain the responsibility of the existing backend/database.

## API adapter and cookies

The browser uses Axios with credentials and same-origin `/api` requests. `server/api.mjs` forwards the supported routes to `API_TARGET`, preserving HTTP-only cookies. Both Vite development/preview and the production Node server use this adapter.

The API does not expose a current-user endpoint. The adapter implements **frontend-only** `GET /api/session`: it reads safe claims from the access cookie, then calls the API's protected `GET /orders` to validate that cookie before returning `{ id, email, role, expiresAt }`. Tokens and secrets never enter browser JavaScript or local storage. Merely decoding a JWT does not authenticate a user; successful backend validation is mandatory.

The adapter adjusts the refresh-cookie path from `/auth` to `/api/auth`, including on logout. The existing API has no refresh endpoint, so expired access sessions return to sign-in. Private cached orders are cleared after expiry or logout.

The current API omits authentication guards on order writes. The frontend adapter requires backend-verified sessions for order/menu writes and an admin role for menu writes. This protects requests made through this frontend; it does not change or secure direct access to the API. Authentication/authorization must ultimately be enforced by the API in a production deployment.

Write requests also reject cross-origin/cross-site origins. The upstream address is a server-side environment setting, never a browser-supplied proxy destination.

## Current API contract

Menu writes send `{ title, description, price }`. Descriptions are displayed on the public menu and included in search.

New orders send `{ orderItems: [{ menuItemId, quantity }] }`. The backend owns prices and creates snapshots containing `menuItemId`, `title`, `unitPrice`, and `quantity`; it also returns `totalPrice` and `completed`. The order composer displays an estimate, while lists, exports, and dashboard charts use the saved server total. Item counts and popular-item charts sum quantities rather than counting array entries.

Existing orders open in a details dialog with their saved item prices and a completion switch. Completion writes send only `{ completed }`. The backend's current `updateOrder` passes the DTO directly to MongoDB without rebuilding item snapshots or recalculating `totalPrice`. For that reason existing order items are read-only; the frontend does not send an item update that would leave invalid snapshots or stale totals. Fixing item updates requires a separate backend change.

Mutations invalidate the feature query after success. This is necessary because the order PATCH endpoint currently returns the pre-update document. Menu refreshes every 60 seconds; orders every 30 seconds and on window focus. There is no fake revenue, table, stock, or payment state.

## Authentication prerequisites

The API must issue a valid access cookie and accept it on protected `GET /orders`. Signing and verification both use `JWT_ACCESS_SECRET`; configure it along with `JWT_REFRESH_SECRET` and the database connection in the API environment. The backend now provides an admin seed script, configured through its `SEED_ADMIN_*` environment values. This refactor does not run that script or change the backend/database.

The API still has no password-reset, session-refresh, or current-user endpoint. The same-origin frontend session adapter remains in `server/`; it verifies the cookie through the protected API before returning public user claims.

Do not commit real database URIs, JWT secrets, or `.env` files.

## Production

```sh
yarn build
yarn start
```

`yarn start` serves `dist` and the API adapter. `WEB_PORT` defaults to 5173 and `WEB_HOST` to `127.0.0.1`; set `WEB_HOST=0.0.0.0` explicitly for a container. Use HTTPS at your reverse proxy when the API sets secure cookies. Currency/locale are build-time settings. `API_TARGET` is a runtime server setting. A static-only host is insufficient unless it provides equivalent `/api` proxy and session behavior.

## Verification

```sh
yarn build
npx playwright install chromium
yarn test:e2e
```

The Playwright suite starts an isolated signed-cookie mock API on port 4311 and the frontend on port 5174. It does not start, modify, or seed the real backend/database. It covers public menu search/sorting/mobile/errors, admin metrics and menu CRUD, staff order creation/completion/deletion with historical prices and server totals, route restrictions, session restoration/logout, HTTP-only cookies, forged sessions, and anonymous/cross-origin write rejection. Screenshots/traces are kept in ignored `test-results`.

## Source layout

The structure follows the existing todo and expense tracker frontends:

```text
src/
  App.tsx                         # mounts Wrapper
  main.tsx                        # React entry point
  index.css                       # explicit stylesheet imports
  components/
    apiServices/                  # Axios transport, endpoints, error messages
    routes/                       # route constants, router, access guards
    wrapper/                      # MUI/Query providers, theme, QueryClient
  features/
    auth/
      api/                        # session, login, logout hooks
      components/                 # login form and story
      login/                      # login page
      types/                      # auth types and Zod schemas
    dashboard/
      components/                 # metrics, charts, recent orders
      types/
      utils/                      # pure dashboard aggregation
      index.tsx                   # page composition
    menu/
      api/                        # menu queries and mutations
      components/                 # forms, filters, lists, public menu sections
      pages/                      # public menu and menu management
      types/
      utils/
    orders/
      api/                        # order queries and mutations
      components/                 # creation/details/deletion dialogs, table
      hooks/                      # form state and filters
      pages/
      types/
      utils/                      # totals, item counts, filtering, CSV export
  shared/
    hooks/                        # notification and current-user hooks
    styles/                       # global base, panels, responsive typography
    ui/                           # brand, feedback, layout, dialogs, headers
    utils/                        # date/currency formatting, validation helpers
server/                           # frontend session/API adapter, production host
tests/                            # isolated API fixtures and browser tests
```

Keep requests, validation of API responses, and cache invalidation in feature `api` hooks. Pages compose those hooks and focused UI components. Keep business calculations in feature `utils`; shared utilities should remain independent of menu/order models. New API URLs belong in `components/apiServices/endpoints.ts` and navigation paths in `components/routes/route.ts`. Feature styles live beside their feature; `index.css` preserves their explicit cascade order.
