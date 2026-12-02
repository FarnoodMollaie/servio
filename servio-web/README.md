# Servio web

A responsive restaurant frontend built with React, TypeScript, Vite, Tailwind CSS, Material UI, TanStack Query, Axios, Zod, and Recharts.

## Run locally

Requires Node.js 22.12+ (Node 24 recommended) and Yarn 1.x. From this folder:

```sh
yarn install
```

Copy `.env.example` to `.env`, set `VITE_API_BASE_URL` to the NestJS server origin, and choose `VITE_CURRENCY` / `VITE_LOCALE` for your restaurant. The defaults are `http://localhost:3000`, `USD`, and `en-US`.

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

Staff are redirected to orders when navigating directly to admin URLs. Roles come from the authenticated `/auth/me` response; there is no user-selectable role. Accounts and administrator provisioning remain the responsibility of the existing backend/database.

## Direct API requests and cookies

Axios calls the NestJS origin in `VITE_API_BASE_URL` directly, with `withCredentials: true`. The default origin is `http://localhost:3000`. Routes are the backend's own paths: `/auth/login`, `/auth/logout`, `/auth/me`, `/menu`, and `/orders`.

`src/shared/api/useGetUserProfile.ts` validates the public profile returned by `GET /auth/me`: `{ _id, email, role, firstName?, lastName? }`. Login, route guards, and session restoration share that query. A 401 means signed out; other errors remain visible with a retry control. Tokens stay in HTTP-only cookies; the frontend does not read or decode them. The backend sets and clears its cookies at their original paths.

The API must allow the frontend's exact origin through CORS with credentials enabled. Its current development configuration allows `http://localhost:5173`. Use the same hostname consistently in the browser and API configuration. The backend is responsible for authenticating and authorizing every protected operation.

## Current API contract

Menu writes send `{ title, description, price }`. Descriptions are displayed on the public menu and included in search.

New orders send `{ orderItems: [{ menuItemId, quantity }] }`. The backend owns prices and creates snapshots containing `menuItemId`, `title`, `unitPrice`, and `quantity`; it also returns `totalPrice` and `completed`. The order composer displays an estimate, while lists, exports, and dashboard charts use the saved server total. Item counts and popular-item charts sum quantities rather than counting array entries.

Existing orders open in a details dialog with their saved item prices and a completion switch. Completion writes send only `{ completed }`. The backend's current `updateOrder` passes the DTO directly to MongoDB without rebuilding item snapshots or recalculating `totalPrice`. For that reason existing order items are read-only; the frontend does not send an item update that would leave invalid snapshots or stale totals. Fixing item updates requires a separate backend change.

Mutations invalidate the feature query after success. This is necessary because the order PATCH endpoint currently returns the pre-update document. Menu refreshes every 60 seconds; orders every 30 seconds and on window focus. There is no fake revenue, table, stock, or payment state.

## Authentication prerequisites

`GET /auth/me` must be protected by `AuthGuard` so the `@currentUser('sub')` decorator receives the verified user ID. Return only public user fields; keep password hashes and refresh tokens out of the profile. The controller inspected during this change still lacked `@UseGuards(AuthGuard)` on that route; backend code was left untouched.

Signing and verification use `JWT_ACCESS_SECRET`; configure it along with `JWT_REFRESH_SECRET` and the database connection in the API environment. The backend's admin seed script uses `SEED_ADMIN_*` environment values. This change does not run that script or modify the database.

The API has no refresh endpoint, so expired access cookies return the user to sign-in. Private cached orders are cleared after expiry or logout. Do not commit real database URIs, JWT secrets, or `.env` files.

## Production

```sh
yarn build
yarn preview
```

`yarn preview` (also available as `yarn start`) locally previews the built frontend. Deploy `dist/` to a static host with SPA fallback to `index.html`. Set `VITE_API_BASE_URL`, currency, and locale before building; they are embedded into the frontend bundle. Configure the API's CORS allowlist for the deployed frontend origin and use HTTPS when secure cookies are enabled.

## Verification

```sh
yarn build
npx playwright install chromium
yarn test:e2e
```

The Playwright suite starts an isolated signed-cookie mock API on port 4311 and the frontend on port 5174, with real browser CORS and credentialed requests. Production-mode tests build into ignored `.test-dist/`, so the normal `dist/` retains its configured API origin. It does not start, modify, or seed the real backend/database. It covers public menu search/sorting/mobile/errors, admin metrics and menu CRUD, staff order creation/completion/deletion with historical prices and server totals, route restrictions, session restoration/logout, HTTP-only cookies, direct cross-origin API calls, expired-cookie redirects, and profile server errors. Screenshots/traces are kept in ignored `test-results`.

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
tests/                            # isolated API fixtures and browser tests
```

Keep requests, validation of API responses, and cache invalidation in feature `api` hooks. Pages compose those hooks and focused UI components. Keep business calculations in feature `utils`; shared utilities should remain independent of menu/order models. New API URLs belong in `components/apiServices/endpoints.ts` and navigation paths in `components/routes/route.ts`. Feature styles live beside their feature; `index.css` preserves their explicit cascade order.
