import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserSession } from '../domain/entities/user-session.entity';
import { User } from 'src/users/entities/user.entity';
import { Company } from 'src/companies/domain/entities/company.entity';

@Injectable()
export class UserSessionService {
  constructor(
    @InjectRepository(UserSession)
    private readonly userSessionRepository: Repository<UserSession>,
  ) {}

  async create(
    user: User,
    company: Company,
    ipAddress: string,
    userAgent: string,
    expiresAt: Date,
  ): Promise<UserSession> {
    const userSession = this.userSessionRepository.create({
      user,
      company,
      ipAddress,
      userAgent,
      lastActivityAt: new Date(),
      expiresAt,
    });

    return this.userSessionRepository.save(userSession);
  }

  async findById(id: number): Promise<UserSession | null> {
    return this.userSessionRepository.findOne({ where: { id } });
  }

  async findByUuid(uuid: string): Promise<UserSession | null> {
    return this.userSessionRepository.findOne({ where: { uuid } });
  }

  async updateLastActivity(id: number): Promise<void> {
    const userSession = await this.findById(id);
    if (userSession) {
      userSession.lastActivityAt = new Date();
      await this.userSessionRepository.save(userSession);
    }
  }

  async invalidate(id: number): Promise<void> {
    await this.userSessionRepository.update(id, { isActive: false });
  }

  async invalidateAllUserSessions(
    userId: number,
    companyId: number,
  ): Promise<void> {
    await this.userSessionRepository.update(
      { userId, companyId, isActive: true },
      { isActive: false },
    );
  }
}
