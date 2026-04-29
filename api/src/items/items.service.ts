import { Injectable } from '@nestjs/common';
import { Item, ItemSortField } from './item.model';
import { ItemsRepository } from './items.repository';
import { ListItemsQueryDto, SortDirection } from './dto/list-items.dto';

export interface ListItemsResult {
  data: Item[];
  total: number;
}

@Injectable()
export class ItemsService {
  constructor(private readonly repository: ItemsRepository) {}

  list(query: ListItemsQueryDto): ListItemsResult {
    const filtered = this.applyFilters(this.repository.findAll(), query);
    const sorted = this.applySort(filtered, query.sortBy ?? 'order', query.sortDirection ?? 'asc');
    return { data: sorted, total: sorted.length };
  }

  listCategories(): string[] {
    const categories = new Set(this.repository.findAll().map((item) => item.category));
    return [...categories].sort((a, b) => a.localeCompare(b));
  }

  private applyFilters(items: Item[], query: ListItemsQueryDto): Item[] {
    let result = items;

    if (query.active && query.active !== 'all') {
      const expected = query.active === 'true';
      result = result.filter((item) => item.active === expected);
    }

    if (query.search) {
      const term = query.search.toLowerCase();
      result = result.filter((item) => item.name.toLowerCase().includes(term));
    }

    if (query.category) {
      const term = query.category.toLowerCase();
      result = result.filter((item) => item.category.toLowerCase() === term);
    }

    return result;
  }

  private applySort(items: Item[], sortBy: ItemSortField, direction: SortDirection): Item[] {
    const factor = direction === 'desc' ? -1 : 1;

    return [...items].sort((a, b) => {
      const left = a[sortBy];
      const right = b[sortBy];
      return this.compare(left, right) * factor;
    });
  }

  private compare(a: Item[ItemSortField], b: Item[ItemSortField]): number {
    if (typeof a === 'string' && typeof b === 'string') {
      return a.localeCompare(b);
    }
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }
}
