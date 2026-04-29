export interface Item {
  id: number;
  name: string;
  active: boolean;
  category: string;
  score: number;
  order: number;
}

export const SORTABLE_COLUMNS = ['name', 'category', 'score', 'order', 'active'] as const;
export type SortField = (typeof SORTABLE_COLUMNS)[number];
export type SortDirection = 'asc' | 'desc';
export type ActiveFilter = 'all' | 'true' | 'false';

export interface ListItemsQuery {
  active?: ActiveFilter;
  search?: string;
  category?: string;
  sortBy?: SortField;
  sortDirection?: SortDirection;
}

export interface ListItemsResponse {
  data: Item[];
  total: number;
}
