import { ListItemsQuery, ListItemsResponse } from '../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '/api');

function buildQuery(params: ListItemsQuery): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }
  const qs = search.toString();
  return qs ? `?${qs}` : '';
}

export async function fetchItems(query: ListItemsQuery): Promise<ListItemsResponse> {
  const res = await fetch(`${API_BASE}/items${buildQuery(query)}`);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Failed to load items (${res.status}): ${body}`);
  }
  return res.json() as Promise<ListItemsResponse>;
}

export async function fetchCategories(): Promise<string[]> {
  const res = await fetch(`${API_BASE}/items/categories`);
  if (!res.ok) {
    throw new Error(`Failed to load categories (${res.status})`);
  }
  const body = (await res.json()) as { data: string[] };
  return body.data;
}
