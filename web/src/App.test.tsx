import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { FIXTURE_CATEGORIES, FIXTURE_ITEMS } from './test/fixtures';
import { Item, ListItemsQuery } from './types';

function applyQuery(query: ListItemsQuery): Item[] {
  let items = [...FIXTURE_ITEMS];

  if (query.active && query.active !== 'all') {
    const expected = query.active === 'true';
    items = items.filter((i) => i.active === expected);
  }
  if (query.search) {
    const term = query.search.toLowerCase();
    items = items.filter((i) => i.name.toLowerCase().includes(term));
  }
  if (query.category) {
    items = items.filter((i) => i.category === query.category);
  }

  const sortBy = query.sortBy ?? 'order';
  const factor = query.sortDirection === 'desc' ? -1 : 1;
  items.sort((a, b) => {
    const av = a[sortBy] as string | number | boolean;
    const bv = b[sortBy] as string | number | boolean;
    if (typeof av === 'string' && typeof bv === 'string') return av.localeCompare(bv) * factor;
    if (av < bv) return -1 * factor;
    if (av > bv) return 1 * factor;
    return 0;
  });

  return items;
}

function mockFetch() {
  return vi.fn(async (input: RequestInfo | URL) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes('/items/categories')) {
      return new Response(JSON.stringify({ data: FIXTURE_CATEGORIES }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    const u = new URL(url, 'http://localhost');
    const query: ListItemsQuery = {
      search: u.searchParams.get('search') ?? undefined,
      active: (u.searchParams.get('active') as ListItemsQuery['active']) ?? undefined,
      category: u.searchParams.get('category') ?? undefined,
      sortBy: (u.searchParams.get('sortBy') as ListItemsQuery['sortBy']) ?? undefined,
      sortDirection: (u.searchParams.get('sortDirection') as ListItemsQuery['sortDirection']) ?? undefined,
    };
    const data = applyQuery(query);
    return new Response(JSON.stringify({ data, total: data.length }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  });
}

function renderApp() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0, staleTime: 0 },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
}

async function getRowNames(): Promise<string[]> {
  const rows = await screen.findAllByRole('row');
  // skip header row
  return rows.slice(1).map((row) => within(row).getAllByRole('cell')[1]?.textContent ?? '');
}

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the items returned by the API', async () => {
    renderApp();
    expect(await screen.findByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Bravo')).toBeInTheDocument();
    expect(screen.getByText('Gamma')).toBeInTheDocument();
    expect(screen.getByText('Delta')).toBeInTheDocument();
  });

  it('filters by search term', async () => {
    renderApp();
    await screen.findByText('Alpha');
    await userEvent.type(screen.getByLabelText(/search items/i), 'alp');
    await waitFor(() => {
      expect(screen.queryByText('Bravo')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Alpha')).toBeInTheDocument();
  });

  it('filters by status (active)', async () => {
    renderApp();
    await screen.findByText('Bravo');
    await userEvent.selectOptions(screen.getByLabelText(/filter by status/i), 'true');
    await waitFor(() => {
      expect(screen.queryByText('Bravo')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Gamma')).toBeInTheDocument();
  });

  it('filters by category', async () => {
    renderApp();
    await screen.findByText('Bravo');
    await userEvent.selectOptions(screen.getByLabelText(/filter by category/i), 'core');
    await waitFor(() => {
      expect(screen.queryByText('Bravo')).not.toBeInTheDocument();
      expect(screen.queryByText('Delta')).not.toBeInTheDocument();
    });
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Gamma')).toBeInTheDocument();
  });

  it('sorts by score and toggles direction', async () => {
    renderApp();
    await screen.findByText('Alpha');

    await userEvent.click(screen.getByRole('button', { name: /sort by score/i }));
    await waitFor(async () => {
      const names = await getRowNames();
      // ascending: 15(Gamma), 20(Bravo), 30(Alpha), 45(Delta)
      expect(names).toEqual(['Gamma', 'Bravo', 'Alpha', 'Delta']);
    });

    await userEvent.click(screen.getByRole('button', { name: /sort by score/i }));
    await waitFor(async () => {
      const names = await getRowNames();
      // descending: 45, 30, 20, 15
      expect(names).toEqual(['Delta', 'Alpha', 'Bravo', 'Gamma']);
    });

    const header = screen.getByRole('columnheader', { name: /score/i });
    expect(header).toHaveAttribute('aria-sort', 'descending');
  });

  it('exposes drag handles for every visible row', async () => {
    renderApp();
    await screen.findByText('Alpha');
    const handles = screen.getAllByRole('button', { name: /^drag /i });
    expect(handles).toHaveLength(FIXTURE_ITEMS.length);
    expect(handles[0]).toHaveAccessibleName(/drag alpha/i);
  });

  it('resets filters when reset button is clicked', async () => {
    renderApp();
    await screen.findByText('Alpha');
    await userEvent.type(screen.getByLabelText(/search items/i), 'alp');
    await waitFor(() => {
      expect(screen.queryByText('Bravo')).not.toBeInTheDocument();
    });
    await userEvent.click(screen.getByRole('button', { name: /reset/i }));
    await waitFor(() => {
      expect(screen.getByText('Bravo')).toBeInTheDocument();
    });
  });
});
