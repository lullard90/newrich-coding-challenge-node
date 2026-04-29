import { Injectable } from '@nestjs/common';
import { Item } from './item.model';
import { ITEMS_DATA } from './data';

@Injectable()
export class ItemsRepository {
  private readonly items: Item[] = ITEMS_DATA.map((item) => ({ ...item }));

  findAll(): Item[] {
    return this.items.map((item) => ({ ...item }));
  }
}
