import { Module } from '@nestjs/common';
import { ItemsModule } from './items/items.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [ItemsModule, HealthModule],
})
export class AppModule {}
