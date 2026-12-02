# servio

Restaurant management monorepo.

```text
servio/
  servio-api/   NestJS + MongoDB backend
  servio-web/   React + TypeScript frontend
```

The frontend uses Tailwind CSS, Material UI, TanStack Query, Axios, Zod, and Recharts. Administrators have an overview dashboard, order management, and menu management. Staff manage orders. Guests can browse the public menu without signing in.

## Start development

Use Node.js 24 and Yarn 1.x. Install each project from the repository root:

```sh
yarn setup
```

The backend needs its own local `servio-api/.env` with `MONGODB_URI`, `PORT` (3000 by default), `NODE_ENV`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Supply your own database address and secrets. Access token signing and verification both use `JWT_ACCESS_SECRET`. Real environment files are intentionally excluded from Git.

Copy `servio-web/.env.example` to `servio-web/.env` and adjust the API address, currency, and locale if needed.

In separate terminals:

```sh
yarn dev:api
yarn dev:web
```

Visit <http://localhost:5173>. The public menu is at `/`, sign-in at `/login`, and authenticated workspaces at `/app`.

## Build and test the frontend

```sh
yarn build:web
yarn --cwd servio-web playwright install chromium
yarn test:web
```

Browser tests use a separate mock API and never write to the real database. For a local build preview, run `yarn --cwd servio-web preview`. Deploy `servio-web/dist/` to a static host and configure `VITE_API_BASE_URL` before building; see [frontend documentation](servio-web/README.md) for deployment details.

## API integration

The frontend follows the current menu/order API: menu items have descriptions; order creation sends menu item IDs and quantities; the backend calculates saved unit prices and totals. Both roles can view, create, complete/reopen, and delete orders. Admins also manage the menu and dashboard.

Existing order items are read-only because the backend update endpoint does not rebuild item snapshots or recalculate totals. Completion updates send only `{ completed }`. See [the detailed frontend contract notes](servio-web/README.md#current-api-contract).

The frontend uses the same feature-based structure as the todo and expense tracker apps: centralized API services/routes/providers, domain-specific API hooks and components, and shared UI/utilities. Authentication requires configured JWT secrets and existing accounts; the API includes an administrator seed script. Real environment files stay outside Git.

The browser calls NestJS directly with credentialed Axios requests. Authentication uses the backend’s protected `GET /auth/me` endpoint. The API must allow the frontend origin through CORS and apply `AuthGuard` to that profile route.
