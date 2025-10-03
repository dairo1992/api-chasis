import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { CompanyUser } from 'src/companies/domain/entities/company-user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CompanyUser)
    private readonly companyUserRepository: Repository<CompanyUser>,
  ) { }

  async create(createUserDto: CreateUserDto): Promise<User> {
    const { email, password, firstName, lastName } = createUserDto;

    const salt = await bcrypt.genSalt();
    const passwordHash = await bcrypt.hash(password, salt);

    const user = this.userRepository.create({
      email,
      passwordHash,
      firstName,
      lastName,
    });

    return this.userRepository.save(user);
  }

  async findOneByEmail(email: string): Promise<User | undefined> {
    return await this.userRepository.findOneBy({ email }) ?? undefined;
  }

  async findUserWithPassword(email: string): Promise<User | undefined> {
    return await this.userRepository.findOne({
      where: { email },
      select: ['id', 'uuid', 'email', 'passwordHash', 'isActive'],
    }) ?? undefined;
  }

  async findOneById(id: number): Promise<User | undefined> {
    return await this.userRepository.findOneBy({ id }) ?? undefined;
  }

  async isUserActiveInCompany(userId: number, companyId: number): Promise<boolean> {
    const companyUser = await this.companyUserRepository.findOne({
      where: {
        userId,
        companyId,
        isActive: true,
      }
    });
    return !!companyUser;
  }
}
