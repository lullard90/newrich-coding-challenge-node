# NewRich Fullstack Coding Challenge - Solution

NestJS API + React (Vite) frontend implementing the spec in [`CHALLENGE.md`](./CHALLENGE.md).

## Project Structure

```
api/   NestJS API (TypeScript)
web/   React + Vite frontend (TypeScript)
```

---

## How to Run

### Backend

```bash
cd api
npm install
npm run dev
```

API: `http://localhost:3001`

Endpoints:
- `GET /items` - list items, supports `active`, `search`, `category`, `sortBy`, `sortDirection` query params
- `GET /items/categories` - distinct categories (used by the frontend filter dropdown)
- `GET /health` - health probe

### Frontend

In a second terminal:

```bash
cd web
npm install
npm run dev
```

App: `http://localhost:5173` (Vite proxies `/api/*` to `http://localhost:3001`).

To configure a different API origin, set `VITE_API_BASE_URL` (e.g. `VITE_API_BASE_URL=http://localhost:3001 npm run dev`).

---

## How to Run Tests

### Backend

```bash
cd api
npm test
```

Covers the items service (filters, sort, edge cases) and an e2e suite that boots the Nest app via `@nestjs/testing` and exercises the controller through `supertest`, including validation rejection paths.

### Frontend

```bash
cd web
npm test
```

Vitest + React Testing Library. Covers the `Filters`, `SortableHeader`, and `ItemsTable` components, plus an `App` integration test that mocks `fetch` and asserts filter, sort-toggle, and reset behavior end-to-end through the React tree.

---

## Assumptions

- Data is in-memory only - no persistence, no auth. Reordering is client-side and not persisted.
- The dataset is small (10 items), so filtering/sorting on the server is cheap and pagination wasn't built.
- The backend is the source of truth for sort order driven by query params; drag-and-drop produces a manual override that is reset whenever the underlying server query changes (filters/sort), which felt like the least surprising behavior.
- Category filter is an exact, case-insensitive match. Search is a case-insensitive substring on `name` only (matching the original spec).
- "At least one additional filter" is satisfied by the **category** dropdown (populated dynamically from `GET /items/categories`).

---

## Design Decisions

### Backend

- **Module-per-feature.** Split the original single-controller setup into `ItemsModule` (with `ItemsController`, `ItemsService`, `ItemsRepository`, DTO) and `HealthModule`. The repository abstraction is trivial today but pins the seam for swapping in a real datastore later without touching service or controller.
- **DTO + global `ValidationPipe`.** `ListItemsQueryDto` uses `class-validator` decorators (`@IsIn`, `@IsString`, `@MaxLength`) plus `class-transformer` `@Transform` to trim/normalize input. The pipe is configured with `whitelist: true` and `forbidNonWhitelisted: true`, so unknown query params return 400 rather than being silently ignored. This replaces the original "permissive parsing" with explicit, typed validation.
- **Sort field is enum-constrained.** `ITEM_SORTABLE_FIELDS` is the single source of truth for what's sortable - the DTO validator and the service typing both consume it, so adding a new sortable column is one edit.
- **String sort uses `localeCompare`.** The original sort used raw `<`/`>`, which gives surprising results across cases/locales.
- **Repository returns clones**, so the service can never mutate the seed data. Verified by an immutability test.

### Frontend

- **Vite + React 19 + TypeScript.** Fast dev server, modern toolchain, built-in test mode.
- **TanStack Query** for server state. Gives caching, request de-duplication, and `placeholderData: previous` to avoid flicker while typing in the search box. The alternative (raw `useEffect` + `useState`) re-implements all of this poorly.
- **Local component state for filters/sort.** Filter inputs are debounced (200ms) before becoming part of the query key, so each keystroke doesn't fire a request.
- **Drag-and-drop: `@dnd-kit/sortable`.** Accessibility-first (keyboard sensor included), works with table semantics, doesn't fight React's render model. The dragged row's order overrides the server-returned order in App state until the underlying query changes.
- **Sortable header indicators.** Each `<th>` gets `aria-sort="ascending|descending|none"` plus a visual chevron. Clicking the active column toggles direction; clicking a different column resets to ascending.
- **Responsive layout via CSS only.** Below 640px, the table flips to a card layout (rows become cards, cells get inline labels via `data-label`). No JS branching, no separate mobile component.
- **Plain CSS in `styles.css`.** No CSS framework; the surface is small enough that a design-token-style set of CSS variables + ~250 lines of CSS is simpler than pulling in Tailwind or MUI.

### Testing

- Backend uses **Jest + ts-jest** (already in the starter) with a new e2e suite under `test/`.
- Frontend uses **Vitest + jsdom + Testing Library**. The App test stubs `fetch` with a faithful in-memory query implementation so the full state machine - debounced search, react-query refetches, sort toggling, reset - is exercised.
- Drag-and-drop is tested at two levels: (1) the `ItemsTable` reorder callback updates the rendered row order when the parent state changes (the actual contract dnd-kit drives), and (2) the App renders a drag handle for every row with the right accessible name. Full pointer/keyboard DnD via dnd-kit's sensors needs real layout boxes, which jsdom doesn't provide; that's better suited to Playwright/Cypress than to a unit test.

---

## Trade-offs

- **No persistence for reordering.** Storing the drag-and-drop order would mean either localStorage or a `PATCH /items/reorder` endpoint with optimistic updates. Out of scope for a 60-minute exercise; the foundation (controlled `items` array driven by `arrayMove`) is in place to add it.
- **No pagination.** Doesn't matter at 10 rows; would need a different table strategy (windowing, server pagination) past ~1k rows.
- **Search is name-only and substring.** A real product would want fuzzy match across multiple fields, probably indexed.
- **In-memory repository.** Real database integration would change the service shape (async, error paths) but not its surface, which is why the repository seam exists.
- **Plain CSS instead of a UI kit.** Faster to write here; a real app would use a component library (Radix, MUI, shadcn) for consistency.

---

## What I'd Improve With More Time

- Persist drag-and-drop ordering server-side, with optimistic updates and rollback on failure.
- Add E2E tests with Playwright covering real pointer drag-and-drop.
- URL-sync the filter/sort state (so users can deep-link to a filtered view).
- Split the items list into paginated chunks; add a virtualized table once the dataset is large enough to warrant it.
- Add OpenAPI generation (`@nestjs/swagger`) and a typed API client generated from the schema.
- Add per-column filter chips and a "clear filter" affordance on each filter individually.
- Surface validation errors from the API as toast notifications instead of an inline error block.
- A small loading skeleton for the table on first load (currently shows a "Loading…" string).
- Add lint + Prettier configs and a CI workflow.

---

## Libraries Used (and Why)

| Library | Where | Why |
|---|---|---|
| `@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express` | api | Required by the challenge constraints. |
| `class-validator`, `class-transformer` | api | First-class Nest pattern for declarative DTO validation/transformation. |
| `@nestjs/testing`, `supertest` | api tests | Standard Nest e2e harness. |
| `react`, `react-dom` | web | Required by the challenge constraints. |
| `@tanstack/react-query` | web | Server-state caching, request de-duping, no-flicker keystroke updates. |
| `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | web | Accessible, table-friendly drag-and-drop. Pairs well with React 19. |
| `vite`, `@vitejs/plugin-react` | web | Build/dev server. |
| `vitest`, `jsdom`, `@testing-library/{react,jest-dom,user-event}` | web tests | Standard React testing stack. |
