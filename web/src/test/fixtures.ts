import { Item } from '../types';

export const FIXTURE_ITEMS: Item[] = [
  { id: 1, name: 'Alpha', active: true, category: 'core', score: 30, order: 1 },
  { id: 2, name: 'Bravo', active: false, category: 'ops', score: 20, order: 2 },
  { id: 3, name: 'Gamma', active: true, category: 'core', score: 15, order: 3 },
  { id: 4, name: 'Delta', active: true, category: 'growth', score: 45, order: 4 },
];

export const FIXTURE_CATEGORIES = ['core', 'growth', 'ops'];
