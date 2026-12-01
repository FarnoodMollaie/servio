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

| Route            | Access          | Features                                                                                                  |
| ---------------- | --------------- | --------------------------------------------------------------------------------------------------------- |
| `/` or `/menu`   | Public          | Live menu, search, price sorting, mobile layout                                                           |
| `/login`         | Public          | Validated email/password sign-in                                                                          |
| `/app/dashboard` | Admin           | 7/30/90-day order metrics, period comparisons, daily value/count chart, item popularity, recent orders    |
| `/app/menu`      | Admin           | Create, edit, search, sort, and delete menu items                                                         |
| `/app/orders`    | Admin and staff | Create/edit orders, quantities, search, date filters, sorting, pagination, CSV export, confirmed deletion |

Staff are redirected to orders when navigating directly to admin URLs. Roles come from the API-issued access cookie; there is no user-selectable role. Accounts and administrator provisioning remain the responsibility of the existing backend/database.

## API adapter and cookies

The browser uses Axios with credentials and same-origin `/api` requests. `server/api.mjs` forwards the supported routes to `API_TARGET`, preserving HTTP-only cookies. Both Vite development/preview and the production Node server use this adapter.

The API does not expose a current-user endpoint. The adapter implements **frontend-only** `GET /api/session`: it reads safe claims from the access cookie, then calls the API's protected `GET /orders` to validate that cookie before returning `{ id, email, role, expiresAt }`. Tokens and secrets never enter browser JavaScript or local storage. Merely decoding a JWT does not authenticate a user; successful backend validation is mandatory.

The adapter adjusts the refresh-cookie path from `/auth` to `/api/auth`, including on logout. The existing API has no refresh endpoint, so expired access sessions return to sign-in. Private cached orders are cleared after expiry or logout.

The current API omits authentication guards on order writes. The frontend adapter requires backend-verified sessions for order/menu writes and an admin role for menu writes. This protects requests made through this frontend; it does not change or secure direct access to the API. Authentication/authorization must ultimately be enforced by the API in a production deployment.

Write requests also reject cross-origin/cross-site origins. The upstream address is a server-side environment setting, never a browser-supplied proxy destination.

## Data compatibility

Menu payloads contain only `{ title, price }`. Order payloads contain only `{ orderItems: [{ title, price }] }`. Quantities are expanded into repeated items to match the backend. Editing an existing order preserves its item names/prices, even if those items have since changed or disappeared from the menu. Update success refetches the collection because the current order PATCH endpoint returns the pre-update document.

The API has no status, table, category, image, stock, payment, tax, or discount fields. These are not fabricated or sent. Dashboard totals are **order value**, not collected revenue; they are based on saved item prices and local-calendar creation dates. Deleted orders leave the totals. Dates that are absent/invalid cannot contribute to date-based charts. Public menu automatically refreshes every 60 seconds; orders every 30 seconds and on window focus.

## Existing backend prerequisites

Backend source and configuration were left unchanged. These existing issues must be resolved separately before live sign-in can work:

- `AuthService.generateTokens` requires `JWT_ACCESS_SECRET`; it is absent from the local API `.env` inspected during implementation. `AuthModule` verifies tokens with `JWT_SECRET`, so the access signing and verification secrets must agree.
- `src/auth/guards/auth.guard.ts` has a constructor dependency on `JwtService` but no `@Injectable()` decorator. Without emitted constructor metadata, Nest cannot inject that dependency; the guard catches the resulting verification error and rejects the request. The API must successfully accept a valid access cookie on `GET /orders` for the frontend session adapter to authenticate.
- The API has no self-service password reset, session refresh, current-user endpoint, or administrator creation endpoint. The frontend does not pretend those features exist.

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

The Playwright suite starts an isolated signed-cookie mock API on port 4311 and the frontend on port 5174. It does not start, modify, or seed the real backend/database. It covers public menu search/sorting/mobile/errors, admin metrics and menu CRUD, staff order CRUD with historical prices, route restrictions, session restoration/logout, HTTP-only cookies, forged sessions, and anonymous/cross-origin write rejection. Screenshots/traces are kept in ignored `test-results`.

## Source layout

- `src/pages`: public menu, login, dashboard, menu management, orders.
- `src/components`: workspace shell, order composer, shared feedback and confirmation UI.
- `src/lib`: Axios/Query setup, Zod contracts, currency/date/CSV helpers.
- `src/theme.ts` and `src/index.css`: MUI theme and Tailwind/CSS styles.
- `server`: shared API/session adapter and production server.
- `tests`: isolated API fixtures and browser integration tests.
