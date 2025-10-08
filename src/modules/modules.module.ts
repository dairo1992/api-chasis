import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Module as ModuleEntity } from './domain/entities/module.entity';
import { ModulesService } from './application/modules.service';
import { ModulesController } from './infraestructure/controllers/modules.controller';

@Module({
  imports: [TypeOrmModule.forFeature([ModuleEntity])],
  providers: [ModulesService],
  controllers: [ModulesController],
  exports: [ModulesService],
})
export class ModulesModule {}
