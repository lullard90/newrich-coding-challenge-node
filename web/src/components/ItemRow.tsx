import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Item } from '../types';

interface ItemRowProps {
  item: Item;
}

export function ItemRow({ item }: ItemRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <tr ref={setNodeRef} style={style} data-testid={`row-${item.id}`} className={isDragging ? 'row--dragging' : ''}>
      <td className="cell-handle">
        <button
          type="button"
          className="drag-handle"
          aria-label={`Drag ${item.name}`}
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
      </td>
      <td data-label="Name">{item.name}</td>
      <td data-label="Category">{item.category}</td>
      <td data-label="Score">{item.score}</td>
      <td data-label="Status">
        <span className={`badge badge--${item.active ? 'active' : 'inactive'}`}>
          {item.active ? 'Active' : 'Inactive'}
        </span>
      </td>
    </tr>
  );
}
