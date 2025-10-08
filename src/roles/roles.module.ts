import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Role } from './domain/entities/role.entity';
import { RolesService } from './application/roles.service';
import { RolesController } from './infraestructure/controllers/roles.controller';
import { ModulesModule } from 'src/modules/modules.module';

@Module({
  imports: [TypeOrmModule.forFeature([Role]), ModulesModule],
  providers: [RolesService],
  controllers: [RolesController],
  exports: [RolesService],
})
export class RolesModule {}
