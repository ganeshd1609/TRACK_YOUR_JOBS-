# Track My Career — Frontend

React 19, TypeScript, Vite, Tailwind CSS v4, Radix UI primitives, and shadcn/ui-style local components. The UI follows the supplied design export in `Track My Career – Dashboard Mockup-project/`.

## Run locally

1. Install Bun and Java 21.
2. Start MySQL and the Spring Boot server in `../Backend` on port `8081`.
3. From this directory run:

   ```sh
   bun install
   bun run dev
   ```

Vite proxies `/api/*` to `http://localhost:8081`. Set `VITE_API_BASE_URL` to override the frontend API base (for example, `https://api.example.com/api/v1`).

## Commands

- `bun run dev` — start Vite with hot reload.
- `bun run build` — type-check and create the production build in `dist/`.
- `bun run lint` — run ESLint.
- `bun run preview` — preview the production build locally.

## Connected features

Dashboard metrics, deadlines, and recently updated jobs load from the Jobs API. Jobs support search, filters, pagination, create, view, update, status changes, and permanent delete. Companies support list, create, view, update, delete, and linked-job views. Interviews, notes, calendar, cover letters, and candidate profile show explicit backend-unavailable states until their API endpoints are implemented; these screens do not use fabricated records.

API contracts are typed in `src/lib/api.ts`. Shared layout and local UI primitives live in `src/components/`; route screens live in `src/pages/`.
