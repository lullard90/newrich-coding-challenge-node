export interface Item {
  id: number;
  name: string;
  active: boolean;
  category: string;
  score: number;
  order: number;
}

export const ITEM_SORTABLE_FIELDS = ['name', 'category', 'score', 'order', 'active'] as const;
export type ItemSortField = (typeof ITEM_SORTABLE_FIELDS)[number];
