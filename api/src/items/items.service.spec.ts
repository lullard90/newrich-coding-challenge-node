import { ItemsService } from './items.service';
import { ItemsRepository } from './items.repository';
import { ListItemsQueryDto } from './dto/list-items.dto';

describe('ItemsService', () => {
  let service: ItemsService;

  beforeEach(() => {
    service = new ItemsService(new ItemsRepository());
  });

  const list = (query: Partial<ListItemsQueryDto> = {}) => service.list(query as ListItemsQueryDto);

  describe('default behavior', () => {
    it('returns all items sorted by order ascending by default', () => {
      const { data, total } = list();
      expect(total).toBe(10);
      expect(data.map((item) => item.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    });

    it('returns total count matching the filtered data length', () => {
      const result = list({ active: 'true' });
      expect(result.total).toBe(result.data.length);
    });
  });

  describe('active filter', () => {
    it('returns only active items when active=true', () => {
      const { data } = list({ active: 'true' });
      expect(data.length).toBeGreaterThan(0);
      expect(data.every((item) => item.active)).toBe(true);
    });

    it('returns only inactive items when active=false', () => {
      const { data } = list({ active: 'false' });
      expect(data.length).toBeGreaterThan(0);
      expect(data.every((item) => !item.active)).toBe(true);
    });

    it('returns all items when active=all', () => {
      const { total } = list({ active: 'all' });
      expect(total).toBe(10);
    });
  });

  describe('text search', () => {
    it('matches partial name (case-insensitive)', () => {
      const { data } = list({ search: 'alp' });
      expect(data).toHaveLength(1);
      expect(data[0]?.name).toBe('Alpha');
    });

    it('matches uppercase queries', () => {
      const { data } = list({ search: 'GAMMA' });
      expect(data).toHaveLength(1);
      expect(data[0]?.name).toBe('Gamma');
    });

    it('returns empty when no name matches', () => {
      const { data, total } = list({ search: 'zzz-no-match' });
      expect(data).toHaveLength(0);
      expect(total).toBe(0);
    });
  });

  describe('category filter', () => {
    it('filters by exact category (case-insensitive)', () => {
      const { data } = list({ category: 'CORE' });
      expect(data.length).toBeGreaterThan(0);
      expect(data.every((item) => item.category === 'core')).toBe(true);
    });

    it('returns empty for unknown category', () => {
      const { data } = list({ category: 'unknown' });
      expect(data).toHaveLength(0);
    });
  });

  describe('combined filters', () => {
    it('applies all filters together', () => {
      const { data } = list({ active: 'true', category: 'core', search: 'a' });
      expect(data.every((item) => item.active && item.category === 'core')).toBe(true);
      expect(data.every((item) => item.name.toLowerCase().includes('a'))).toBe(true);
    });
  });

  describe('sorting', () => {
    it('sorts by score ascending', () => {
      const { data } = list({ sortBy: 'score', sortDirection: 'asc' });
      const scores = data.map((item) => item.score);
      expect(scores).toEqual([...scores].sort((a, b) => a - b));
    });

    it('sorts by score descending', () => {
      const { data } = list({ sortBy: 'score', sortDirection: 'desc' });
      const scores = data.map((item) => item.score);
      expect(scores).toEqual([...scores].sort((a, b) => b - a));
    });

    it('sorts strings alphabetically with locale compare', () => {
      const { data } = list({ sortBy: 'name', sortDirection: 'asc' });
      const names = data.map((item) => item.name);
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    });

    it('sorts strings reverse alphabetically when descending', () => {
      const { data } = list({ sortBy: 'name', sortDirection: 'desc' });
      const names = data.map((item) => item.name);
      expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
    });

    it('defaults to ascending direction when only sortBy is provided', () => {
      const { data: asc } = list({ sortBy: 'score' });
      const { data: explicit } = list({ sortBy: 'score', sortDirection: 'asc' });
      expect(asc.map((item) => item.id)).toEqual(explicit.map((item) => item.id));
    });
  });

  describe('listCategories', () => {
    it('returns unique categories sorted alphabetically', () => {
      const categories = service.listCategories();
      expect(categories).toEqual(['core', 'growth', 'ops']);
    });
  });

  describe('immutability', () => {
    it('does not mutate the underlying repository when sorting', () => {
      const before = list().data.map((item) => item.id);
      list({ sortBy: 'score', sortDirection: 'desc' });
      const after = list().data.map((item) => item.id);
      expect(after).toEqual(before);
    });
  });
});
