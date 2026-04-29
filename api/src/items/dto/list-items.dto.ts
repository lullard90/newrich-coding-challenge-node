import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ITEM_SORTABLE_FIELDS } from '../item.model';
import type { ItemSortField } from '../item.model';

export type ActiveFilter = 'all' | 'true' | 'false';
export type SortDirection = 'asc' | 'desc';

const ACTIVE_VALUES: ActiveFilter[] = ['all', 'true', 'false'];
const SORT_DIRECTIONS: SortDirection[] = ['asc', 'desc'];

export class ListItemsQueryDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase().trim() : value))
  @IsIn(ACTIVE_VALUES, { message: 'active must be one of: all, true, false' })
  active?: ActiveFilter;

  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  search?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  category?: string;

  @IsOptional()
  @IsIn(ITEM_SORTABLE_FIELDS, {
    message: `sortBy must be one of: ${ITEM_SORTABLE_FIELDS.join(', ')}`,
  })
  sortBy?: ItemSortField;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.toLowerCase().trim() : value))
  @IsIn(SORT_DIRECTIONS, { message: 'sortDirection must be asc or desc' })
  sortDirection?: SortDirection;
}
