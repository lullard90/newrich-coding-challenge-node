import { ChangeEvent } from 'react';
import { ActiveFilter } from '../types';

interface FiltersProps {
  search: string;
  active: ActiveFilter;
  category: string;
  categories: string[];
  onSearchChange: (value: string) => void;
  onActiveChange: (value: ActiveFilter) => void;
  onCategoryChange: (value: string) => void;
  onReset: () => void;
}

export function Filters({
  search,
  active,
  category,
  categories,
  onSearchChange,
  onActiveChange,
  onCategoryChange,
  onReset,
}: FiltersProps) {
  return (
    <div className="filters">
      <label className="filters__field">
        <span>Search</span>
        <input
          type="search"
          value={search}
          onChange={(e: ChangeEvent<HTMLInputElement>) => onSearchChange(e.target.value)}
          placeholder="Search by name…"
          aria-label="Search items by name"
        />
      </label>

      <label className="filters__field">
        <span>Status</span>
        <select
          value={active}
          onChange={(e) => onActiveChange(e.target.value as ActiveFilter)}
          aria-label="Filter by status"
        >
          <option value="all">All</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
      </label>

      <label className="filters__field">
        <span>Category</span>
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>

      <button type="button" className="filters__reset" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
