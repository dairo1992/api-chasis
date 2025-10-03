import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from '../domain/entities/company.entity';

import { CompanyUser } from '../domain/entities/company-user.entity';
import { CreateCompanyDto } from './dto/create-company.dto';

@Injectable()
export class CompaniesService {
  constructor(
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyUser)
    private readonly companyUserRepository: Repository<CompanyUser>,
  ) {}

  async create(createCompanyDto: CreateCompanyDto): Promise<Company> {
    const company = this.companyRepository.create(createCompanyDto);
    return this.companyRepository.save(company);
  }

  async addUserToCompany(
    companyId: number,
    userId: number,
  ): Promise<CompanyUser> {
    const companyUser = this.companyUserRepository.create({
      companyId,
      userId,
      isActive: true,
    });
    return this.companyUserRepository.save(companyUser);
  }

  async findOneByUuid(uuid: string): Promise<Company | undefined> {
    return (await this.companyRepository.findOneBy({ uuid })) ?? undefined;
  }

  async isUserInCompany(companyId: number, userId: number): Promise<boolean> {
    const count = await this.companyUserRepository.count({
      where: { companyId, userId },
    });
    return count > 0;
  }
}
