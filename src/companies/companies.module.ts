import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from './domain/entities/company.entity';
import { CompaniesService } from './application/companies.service';
import { CompanyUser } from './domain/entities/company-user.entity';
import { CompaniesController } from './infraestructure/controllers/companies.controller';
import { TenancyModule } from 'src/tenancy/tenancy.module';

@Module({
  imports: [TypeOrmModule.forFeature([Company, CompanyUser]), TenancyModule],
  providers: [CompaniesService],
  controllers: [CompaniesController],
  exports: [CompaniesService, TypeOrmModule],
})
export class CompaniesModule { }
