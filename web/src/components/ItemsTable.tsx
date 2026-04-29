import { useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Item, SortDirection, SortField } from '../types';
import { ItemRow } from './ItemRow';
import { SortableHeader } from './SortableHeader';

interface ItemsTableProps {
  items: Item[];
  sortBy: SortField | undefined;
  sortDirection: SortDirection;
  onSort: (field: SortField) => void;
  onReorder: (next: Item[]) => void;
}

export function ItemsTable({ items, sortBy, sortDirection, onSort, onReorder }: ItemsTableProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over || active.id === over.id) return;
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      if (oldIndex === -1 || newIndex === -1) return;
      onReorder(arrayMove(items, oldIndex, newIndex));
    },
    [items, onReorder],
  );

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <div className="table-wrapper">
        <table className="items-table">
          <thead>
            <tr>
              <th aria-label="Drag handle" className="th-handle" />
              <SortableHeader field="name" label="Name" currentSort={sortBy} direction={sortDirection} onSort={onSort} />
              <SortableHeader field="category" label="Category" currentSort={sortBy} direction={sortDirection} onSort={onSort} />
              <SortableHeader field="score" label="Score" currentSort={sortBy} direction={sortDirection} onSort={onSort} />
              <SortableHeader field="active" label="Status" currentSort={sortBy} direction={sortDirection} onSort={onSort} />
            </tr>
          </thead>
          <tbody>
            <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
              {items.map((item) => (
                <ItemRow key={item.id} item={item} />
              ))}
            </SortableContext>
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="empty">
                  No items match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </DndContext>
  );
}
