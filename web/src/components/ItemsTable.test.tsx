import { useState } from 'react';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { arrayMove } from '@dnd-kit/sortable';
import { ItemsTable } from './ItemsTable';
import { FIXTURE_ITEMS } from '../test/fixtures';
import { Item } from '../types';

function getRowNames(): string[] {
  const rows = screen.getAllByRole('row');
  return rows.slice(1).map((row) => within(row).getAllByRole('cell')[1]?.textContent ?? '');
}

describe('ItemsTable', () => {
  it('renders rows in the order they are passed', () => {
    render(
      <ItemsTable
        items={FIXTURE_ITEMS}
        sortBy={undefined}
        sortDirection="asc"
        onSort={() => {}}
        onReorder={() => {}}
      />,
    );
    expect(getRowNames()).toEqual(['Alpha', 'Bravo', 'Gamma', 'Delta']);
  });

  it('renders empty state when no items', () => {
    render(
      <ItemsTable
        items={[]}
        sortBy={undefined}
        sortDirection="asc"
        onSort={() => {}}
        onReorder={() => {}}
      />,
    );
    expect(screen.getByText(/no items match/i)).toBeInTheDocument();
  });

  it('updates rendered order when reorder produces new array (drag-and-drop result)', async () => {
    function Wrapper() {
      const [items, setItems] = useState<Item[]>(FIXTURE_ITEMS);
      return (
        <>
          <button
            type="button"
            data-testid="simulate-drag"
            onClick={() => setItems(arrayMove(items, 0, 2))}
          >
            simulate dnd
          </button>
          <ItemsTable
            items={items}
            sortBy={undefined}
            sortDirection="asc"
            onSort={() => {}}
            onReorder={setItems}
          />
        </>
      );
    }

    render(<Wrapper />);
    expect(getRowNames()).toEqual(['Alpha', 'Bravo', 'Gamma', 'Delta']);
    await userEvent.click(screen.getByTestId('simulate-drag'));
    expect(getRowNames()).toEqual(['Bravo', 'Gamma', 'Alpha', 'Delta']);
  });

  it('calls onSort when a column header is clicked', async () => {
    const onSort = vi.fn();
    render(
      <ItemsTable
        items={FIXTURE_ITEMS}
        sortBy={undefined}
        sortDirection="asc"
        onSort={onSort}
        onReorder={() => {}}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /sort by score/i }));
    expect(onSort).toHaveBeenCalledWith('score');
  });
});
