import { useEffect, useMemo, useState } from 'react';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import { useCategories, useItems } from './hooks/useItems';
import { ActiveFilter, Item, SortDirection, SortField } from './types';
import { Filters } from './components/Filters';
import { ItemsTable } from './components/ItemsTable';

const DEFAULT_ACTIVE: ActiveFilter = 'all';

export function App() {
  const [search, setSearch] = useState('');
  const [active, setActive] = useState<ActiveFilter>(DEFAULT_ACTIVE);
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState<SortField | undefined>(undefined);
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [manualOrder, setManualOrder] = useState<Item[] | null>(null);

  const debouncedSearch = useDebouncedValue(search, 200);

  const query = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      active,
      category: category || undefined,
      sortBy,
      sortDirection,
    }),
    [debouncedSearch, active, category, sortBy, sortDirection],
  );

  const itemsQuery = useItems(query);
  const categoriesQuery = useCategories();

  // Reset manual reorder whenever the underlying server-side ordering changes.
  useEffect(() => {
    setManualOrder(null);
  }, [debouncedSearch, active, category, sortBy, sortDirection]);

  const serverItems = itemsQuery.data?.data ?? [];
  const items = manualOrder ?? serverItems;

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  const handleReset = () => {
    setSearch('');
    setActive(DEFAULT_ACTIVE);
    setCategory('');
    setSortBy(undefined);
    setSortDirection('asc');
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>Items</h1>
        <p className="app__subtitle">
          Browse, filter, sort, and reorder items.
          {itemsQuery.data ? ` Showing ${items.length} of ${itemsQuery.data.total}.` : null}
        </p>
      </header>

      <Filters
        search={search}
        active={active}
        category={category}
        categories={categoriesQuery.data ?? []}
        onSearchChange={setSearch}
        onActiveChange={setActive}
        onCategoryChange={setCategory}
        onReset={handleReset}
      />

      {itemsQuery.isError && (
        <div role="alert" className="error">
          Failed to load items. {itemsQuery.error.message}
        </div>
      )}

      {itemsQuery.isLoading ? (
        <div className="loading" role="status">
          Loading…
        </div>
      ) : (
        <ItemsTable
          items={items}
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSort={handleSort}
          onReorder={setManualOrder}
        />
      )}
    </div>
  );
}
