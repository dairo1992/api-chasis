import { Module } from '@nestjs/common';
import { UsersService } from './application/users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyUser } from 'src/companies/domain/entities/company-user.entity';
import { User } from './entities/user.entity';
import { TenancyModule } from 'src/tenancy/tenancy.module';
import { UsersController } from './infraestructure/controllers/users.controller';
import { CompaniesModule } from 'src/companies/companies.module';
import { CompaniesService } from 'src/companies/application/companies.service';
@Module({
  imports: [
    TypeOrmModule.forFeature([User, CompanyUser]), // <--- SE AÑADE CompanyUser AQUÍ
    TenancyModule,
    CompaniesModule,
  ],
  controllers: [UsersController],
  providers: [UsersService, CompaniesService],
  exports: [UsersService], // Exportamos para que otros módulos (como AuthModule) puedan usarlo
})
export class UsersModule {}
