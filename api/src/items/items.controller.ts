import { Controller, Get, Query } from '@nestjs/common';
import { ItemsService } from './items.service';
import type { ListItemsResult } from './items.service';
import { ListItemsQueryDto } from './dto/list-items.dto';

@Controller('items')
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Get()
  list(@Query() query: ListItemsQueryDto): ListItemsResult {
    return this.itemsService.list(query);
  }

  @Get('categories')
  categories(): { data: string[] } {
    return { data: this.itemsService.listCategories() };
  }
}
