import { SortDirection, SortField } from '../types';

interface SortableHeaderProps {
  field: SortField;
  label: string;
  currentSort: SortField | undefined;
  direction: SortDirection;
  onSort: (field: SortField) => void;
}

export function SortableHeader({ field, label, currentSort, direction, onSort }: SortableHeaderProps) {
  const isActive = currentSort === field;
  const indicator = !isActive ? '⇅' : direction === 'asc' ? '▲' : '▼';
  const ariaSort = !isActive ? 'none' : direction === 'asc' ? 'ascending' : 'descending';

  return (
    <th aria-sort={ariaSort} className="th-sortable">
      <button
        type="button"
        className={`th-button${isActive ? ' th-button--active' : ''}`}
        onClick={() => onSort(field)}
        aria-label={`Sort by ${label}`}
      >
        <span>{label}</span>
        <span className="th-indicator" aria-hidden="true">
          {indicator}
        </span>
      </button>
    </th>
  );
}
