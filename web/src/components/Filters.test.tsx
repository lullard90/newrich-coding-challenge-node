import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Filters } from './Filters';

const noop = () => {};

const baseProps = {
  search: '',
  active: 'all' as const,
  category: '',
  categories: ['core', 'growth', 'ops'],
  onSearchChange: noop,
  onActiveChange: noop,
  onCategoryChange: noop,
  onReset: noop,
};

describe('Filters', () => {
  it('renders search, status, and category controls', () => {
    render(<Filters {...baseProps} />);
    expect(screen.getByLabelText(/search items/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/filter by category/i)).toBeInTheDocument();
  });

  it('emits search changes', async () => {
    const onSearchChange = vi.fn();
    render(<Filters {...baseProps} onSearchChange={onSearchChange} />);
    await userEvent.type(screen.getByLabelText(/search items/i), 'a');
    expect(onSearchChange).toHaveBeenCalledWith('a');
  });

  it('emits active changes when status select is changed', async () => {
    const onActiveChange = vi.fn();
    render(<Filters {...baseProps} onActiveChange={onActiveChange} />);
    await userEvent.selectOptions(screen.getByLabelText(/filter by status/i), 'true');
    expect(onActiveChange).toHaveBeenCalledWith('true');
  });

  it('emits category changes', async () => {
    const onCategoryChange = vi.fn();
    render(<Filters {...baseProps} onCategoryChange={onCategoryChange} />);
    await userEvent.selectOptions(screen.getByLabelText(/filter by category/i), 'ops');
    expect(onCategoryChange).toHaveBeenCalledWith('ops');
  });

  it('triggers reset', async () => {
    const onReset = vi.fn();
    render(<Filters {...baseProps} onReset={onReset} />);
    await userEvent.click(screen.getByRole('button', { name: /reset/i }));
    expect(onReset).toHaveBeenCalled();
  });
});
