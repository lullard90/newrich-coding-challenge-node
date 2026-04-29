import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SortableHeader } from './SortableHeader';

function renderHeader(
  override: Partial<React.ComponentProps<typeof SortableHeader>> = {},
) {
  const onSort = vi.fn();
  const props = {
    field: 'name' as const,
    label: 'Name',
    currentSort: undefined,
    direction: 'asc' as const,
    onSort,
    ...override,
  };
  render(
    <table>
      <thead>
        <tr>
          <SortableHeader {...props} />
        </tr>
      </thead>
    </table>,
  );
  return { onSort };
}

describe('SortableHeader', () => {
  it('shows neutral indicator and aria-sort=none when not active', () => {
    renderHeader();
    const th = screen.getByRole('columnheader');
    expect(th).toHaveAttribute('aria-sort', 'none');
  });

  it('shows ascending indicator when active asc', () => {
    renderHeader({ currentSort: 'name', direction: 'asc' });
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'ascending');
  });

  it('shows descending indicator when active desc', () => {
    renderHeader({ currentSort: 'name', direction: 'desc' });
    expect(screen.getByRole('columnheader')).toHaveAttribute('aria-sort', 'descending');
  });

  it('calls onSort when clicked', async () => {
    const { onSort } = renderHeader();
    await userEvent.click(screen.getByRole('button', { name: /sort by name/i }));
    expect(onSort).toHaveBeenCalledWith('name');
  });
});
