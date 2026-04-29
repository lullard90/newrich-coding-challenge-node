import { useQuery } from '@tanstack/react-query';
import { fetchCategories, fetchItems } from '../api/client';
import { ListItemsQuery } from '../types';

export function useItems(query: ListItemsQuery) {
  return useQuery({
    queryKey: ['items', query],
    queryFn: () => fetchItems(query),
    placeholderData: (previous) => previous,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 5 * 60 * 1000,
  });
}
