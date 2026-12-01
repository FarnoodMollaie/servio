# servio

Restaurant management monorepo.

```text
servio/
  servio-api/   NestJS + MongoDB backend (existing source, unchanged)
  servio-web/   React + TypeScript frontend
```

The frontend uses Tailwind CSS, Material UI, TanStack Query, Axios, Zod, and Recharts. Administrators have an overview dashboard, order management, and menu management. Staff manage orders. Guests can browse the public menu without signing in.

## Start development

Use Node.js 24 and Yarn 1.x. Install each project from the repository root:

```sh
yarn setup
```

The backend needs its own local `servio-api/.env` with `MONGODB_URI`, `PORT` (3000 by default), `NODE_ENV`, `JWT_SECRET`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`. Supply your own database address and secrets. Access token signing currently uses `JWT_ACCESS_SECRET`, while verification uses `JWT_SECRET`; those values must agree. Real environment files are intentionally excluded from Git.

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

Browser tests use a separate mock API and never write to the real database. For production, run `yarn --cwd servio-web start` after building. The frontend Node server provides same-origin API proxying and session restoration; see [frontend documentation](servio-web/README.md) for deployment details.

## Backend integration status

The backend source was preserved exactly. The frontend uses only its existing menu and order fields/endpoints. Orders do not have statuses, tables, or payment records, so the dashboard shows order value and volume rather than collected revenue or invented operational states.

There are existing authentication prerequisites to address separately: the local backend environment inspected during implementation lacks `JWT_ACCESS_SECRET`, and `AuthGuard` has a `JwtService` constructor dependency without `@Injectable()`. The protected `GET /orders` must accept a valid access cookie before live frontend sessions can work. No backend fixes or environment changes were made. See [the detailed integration notes](servio-web/README.md#existing-backend-prerequisites).

Accounts and admin provisioning belong to the existing backend/database; the frontend does not let users choose their role. The current backend omits guards on order writes. The frontend proxy validates sessions for those writes, but direct backend access still requires proper backend authorization before public production deployment.
