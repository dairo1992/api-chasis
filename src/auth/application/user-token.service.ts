import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserToken } from '../domain/entities/user-token.entity';
import { User } from 'src/users/entities/user.entity';
import { Company } from 'src/companies/domain/entities/company.entity';

@Injectable()
export class UserTokenService {
  constructor(
    @InjectRepository(UserToken)
    private readonly userTokenRepository: Repository<UserToken>,
  ) {}

  async create(
    user: User,
    company: Company,
    token: string,
    tokenType: string,
    expiresAt: Date,
  ): Promise<UserToken> {
    const userToken = this.userTokenRepository.create({
      user,
      company,
      token,
      tokenType,
      expiresAt,
    });

    return this.userTokenRepository.save(userToken);
  }

  async findByToken(token: string): Promise<UserToken | null> {
    return this.userTokenRepository.findOne({
      where: { token },
      relations: ['user', 'company'],
    });
  }

  async revoke(token: string): Promise<void> {
    const userToken = await this.findByToken(token);
    if (userToken) {
      userToken.revokedAt = new Date();
      await this.userTokenRepository.save(userToken);
    }
  }

  async updateLastUsedAt(id: number): Promise<void> {
    await this.userTokenRepository.update(id, { lastUsedAt: new Date() });
  }
}
