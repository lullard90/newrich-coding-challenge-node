# My Approach

Quick walkthrough of the key decisions I made, file by file. I'll focus on the *why* rather than just describing what the code does.

---

## Backend

### `api/src/items/item.model.ts`

Single source of truth for the `Item` shape and the list of sortable fields. I put `ITEM_SORTABLE_FIELDS` here as a `const` tuple so it can be imported into the DTO for `@IsIn` validation — that way the allowed sort fields are never out of sync with the model. If you add a field to `Item`, you add it to the tuple once and validation picks it up automatically.

### `api/src/items/items.repository.ts`

Intentionally thin. It holds the in-memory data and returns shallow copies of each item on `findAll()`. The copy is the whole point — without it, any mutation in the service layer would silently corrupt the store across requests. The repository doesn't know anything about filtering or sorting; that's not its job.

### `api/src/items/items.service.ts`

This is where all the business logic lives. Three private methods: `applyFilters`, `applySort`, and `compare`. I kept them separate rather than chaining everything into one big reduce because it makes the individual pieces easy to test in isolation and easy to read top-to-bottom.

A few specifics worth calling out:

- `applySort` spreads the array before sorting (`[...items].sort(...)`) so it never mutates what came in from the repository.
- `compare` uses `localeCompare` for strings — important for alphabetical sort correctness across names like "Golf" vs "Gamma".
- The `active` filter is a string at the HTTP boundary (`'true'` / `'false'` / `'all'`) but gets compared against the boolean `item.active`. I convert it explicitly rather than relying on JS coercion.
- `listCategories` builds from a `Set` so duplicates are handled without any manual dedup logic.

### `api/src/items/dto/list-items.dto.ts`

This is the validation boundary. A few things I was deliberate about here:

- `@Transform` runs *before* `@IsIn` so the casing of the incoming query string doesn't matter (`?active=True` still validates correctly).
- `@MaxLength` on `search` and `category` — not because I expect abuse, but because an unbounded string input that gets lowercased and used in `.includes()` is the kind of thing that bites you later.
- `sortBy` reuses `ITEM_SORTABLE_FIELDS` from the model, same reason as above.
- The `ValidationPipe` in `main.ts` has `forbidNonWhitelisted: true`, which means any query param that isn't declared in the DTO throws a 400. That's stricter than the default but it's the right call for a typed API.

### `api/test/items.e2e-spec.ts`

I use `@nestjs/testing` with `supertest` rather than mocking the HTTP layer. The e2e suite boots the real Nest app and hits it through actual HTTP so it exercises the validation pipe, routing, and controller together. The unit tests in `items.service.spec.ts` cover all the logic branches; the e2e tests are there to prove the wiring is correct — including rejection paths (unknown `sortBy`, unknown `active`, unknown params).

---

## Frontend

### `web/src/api/client.ts`

Kept this as a plain module, not a class or a singleton. It builds the query string from whatever params are defined (skipping nulls and empty strings), then throws on non-OK responses with the status and body included in the error message. The `fetchCategories` function unwraps the `{ data: string[] }` envelope so the hook gets a plain array.

### `web/src/hooks/useItems.ts`

Two hooks: `useItems` and `useCategories`. The main thing in `useItems` is `placeholderData: (previous) => previous` — this keeps the previous results on screen while a new fetch is in flight, so filtering doesn't cause the table to flash to empty on every keystroke. `useCategories` has a 5-minute `staleTime` because categories don't change at runtime and there's no reason to re-fetch them on every mount.

### `web/src/hooks/useDebouncedValue.ts`

Simple debounce hook. 200ms on the search input — enough to avoid firing a request on every keystroke without feeling laggy. Returns the debounced value so the caller doesn't need to know it's debounced at all.

### `web/src/App.tsx`

All the state lives here: `search`, `active`, `category`, `sortBy`, `sortDirection`, and `manualOrder`. I considered splitting the filter state into a reducer but for five fields it felt like over-engineering.

The `manualOrder` piece is the most interesting. When the user drags a row, I store the reordered array in local state. But when they change a filter or sort, that manual order should be thrown away — the server is now returning a different set of results. The `useEffect` that resets `manualOrder` on any filter/sort change handles that. It runs *before* the new data arrives, which is what you want.

`useMemo` on the query object means `useItems` only refetches when the query actually changes, not on every render.

### `web/src/components/ItemsTable.tsx`

I went with `@dnd-kit` over something like `react-beautiful-dnd` because dnd-kit has first-class keyboard support out of the box. `activationConstraint: { distance: 5 }` on the `PointerSensor` means a small accidental movement doesn't start a drag — you have to mean it. `handleDragEnd` is wrapped in `useCallback` so it doesn't recreate on every render.

The empty state (`No items match the current filters`) lives inside a `<tr>` with `colSpan={5}` so it stays in the table flow rather than breaking the layout.

### `web/src/components/SortableHeader.tsx`

Sets `aria-sort` on the `<th>` correctly (`ascending`, `descending`, or `none`). That's the attribute screen readers use to understand table sort state, so it matters.

### Testing

Unit tests for the individual components (`Filters`, `ItemsTable`, `SortableHeader`) use `@testing-library/react` and test behavior rather than implementation — clicking buttons, selecting options, checking what appears in the DOM. The `App.test.tsx` integration tests stub `fetch` globally and run the full component tree, which lets me test the filter/sort/reset flow end-to-end without a running server.
