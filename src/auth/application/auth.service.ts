import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from 'src/users/application/users.service';
import { CompaniesService } from 'src/companies/application/companies.service';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtPayload } from '../domain/interfaces/jwt-payload.interface';
import { CompanyUser } from 'src/companies/domain/entities/company-user.entity';
import { UserTokenService } from './user-token.service';
import { UserSessionService } from './user-session.service';
import { CompanyRole } from 'src/companies/domain/entities/company-role.entity';
import { IpAddressService } from 'src/shared/utils/application/ip-address.service';
import { UserCompanyRole } from 'src/companies/domain/entities/user-company-role.entity';

export enum TokenType {
  ACCESS = 'ACCESS',
  REFRESH = 'REFRESH',
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly companiesService: CompaniesService,
    private readonly jwtService: JwtService,
    private readonly userTokenService: UserTokenService,
    private readonly userSessionService: UserSessionService,
    private readonly ipAddressService: IpAddressService,
    @InjectRepository(CompanyUser)
    private readonly companyUserRepository: Repository<CompanyUser>,
    @InjectRepository(UserCompanyRole)
    private readonly userCompanyRoleRepository: Repository<UserCompanyRole>,
  ) { }

  async register(registerDto: RegisterAuthDto) {
    const { firstName, lastName, email, password, companyName } = registerDto;

    const existingUser = await this.usersService.findOneByEmail(email);
    if (existingUser) {
      throw new ConflictException('El correo electrónico ya está en uso');
    }

    const newUser = await this.usersService.create({
      firstName,
      lastName,
      email,
      password,
      companyUuid: '',
    });

    const newCompany = await this.companiesService.create({
      name: companyName,
      ownerUserId: newUser.id,
    });

    await this.companiesService.addUserToCompany(newCompany.id, newUser.id);

    return {
      message: 'Registro exitoso. Ahora puedes iniciar sesión.',
      user: { id: newUser.uuid, email: newUser.email },
      company: { id: newCompany.uuid, name: newCompany.name },
    };
  }

  async login(loginDto: LoginAuthDto, request?: any, userAgent?: string) {
    const { email, password, companyUuid } = loginDto;
    const ipAddress = this.ipAddressService.getIpAddress(request);

    const user = await this.usersService.findUserWithPassword(email);
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isPasswordMatching = await bcrypt.compare(
      password,
      user.passwordHash,
    );
    if (!isPasswordMatching) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const company = await this.companiesService.findOneByUuid(companyUuid);
    if (!company) {
      throw new UnauthorizedException('Empresa no encontrada');
    }

    const isUserInCompany = await this.companiesService.isUserInCompany(
      company.id,
      user.id,
    );
    if (!isUserInCompany) {
      throw new UnauthorizedException('El usuario no pertenece a esta empresa');
    }

    const userRolesData = await this.getUserRolesAndModules(user.id, company.id);

    const payload: JwtPayload = {
      sub: user.id,
      uuid: user.uuid,
      email: user.email,
      companyId: company.id,
      companyUuid: company.uuid,
      role: userRolesData.roles[0] || '',
      modules: userRolesData.modules,
    };

    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.generateRefreshToken();

    const accessTokenExpiry = new Date();
    accessTokenExpiry.setHours(accessTokenExpiry.getHours() + 1);

    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 30);

    const refreshTokenHash = this.hashToken(refreshToken);

    await this.userTokenService.create(
      user,
      company,
      refreshTokenHash,
      TokenType.REFRESH,
      refreshTokenExpiry,
    );

    await this.userTokenService.create(
      user,
      company,
      accessToken,
      TokenType.ACCESS,
      accessTokenExpiry,
    );

    const sessionExpiry = new Date();
    sessionExpiry.setHours(sessionExpiry.getHours() + 24);

    const session = await this.userSessionService.create(
      user,
      company,
      ipAddress,
      userAgent ?? 'NO_FOUND',
      sessionExpiry,
    );

    await this.usersService.updateLastLogin(user.id);

    return {
      accessToken,
      refreshToken,
      sessionToken: session.uuid,
      expiresIn: 3600,
      user: {
        id: user.uuid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      },
      company: {
        id: company.uuid,
        name: company.name,
      },
      roles: userRolesData.roles,
      modules: userRolesData.modules,
      permissions: userRolesData.permissions,
    };
  }

  /**
   * Obtiene los roles, módulos y permisos del usuario en una empresa específica
   * @private
   * @param userId
   * @param companyId
   * @returns
   *
   */
  private async getUserRolesAndModules(userId: number, companyId: number) {
    const companyUser = await this.companyUserRepository.findOne({
      where: {
        userId,
        companyId,
        isActive: true,
      },
    });

    if (!companyUser) {
      return { roles: [], modules: [], permissions: [] };
    }

    const userRoles = await this.userCompanyRoleRepository
      .createQueryBuilder('ucr')
      .leftJoinAndSelect('ucr.role', 'role')
      .leftJoinAndSelect('role.permissions', 'permissions')
      .leftJoinAndSelect('role.modules', 'modules')
      .where('ucr.company_user_id = :companyUserId', { companyUserId: companyUser.id })
      .andWhere('ucr.is_active = :isActive', { isActive: true })
      .andWhere('(ucr.expires_at IS NULL OR ucr.expires_at > NOW())')
      .getMany();

    const roles = userRoles.map(userRole => userRole.role?.name).filter(Boolean);
    const permissions = userRoles.flatMap(userRole =>
      userRole.role?.permissions?.map(p => p.name) || []
    );
    const modules = userRoles.flatMap(userRole =>
      userRole.role?.modules?.map(m => m.name) || []
    );

    // Eliminar duplicados
    const uniquePermissions = [...new Set(permissions)];
    const uniqueModules = [...new Set(modules)];

    return { roles, modules: uniqueModules, permissions: uniquePermissions };
  }

  private generateRefreshToken(): string {
    return crypto.randomBytes(64).toString('hex');
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async logout(sessionUuid: string) {
    const session = await this.userSessionService.findByUuid(sessionUuid);
    if (session) {
      await this.userSessionService.invalidate(session.id);
    }

    return { message: 'Sesión cerrada exitosamente' };
  }

  async refreshAccessToken(refreshToken: string) {
    const refreshTokenHash = this.hashToken(refreshToken);

    const tokenRecord =
      await this.userTokenService.findByToken(refreshTokenHash);

    if (
      !tokenRecord ||
      tokenRecord.revokedAt ||
      !tokenRecord.expiresAt ||
      tokenRecord.expiresAt < new Date()
    ) {
      throw new UnauthorizedException('Refresh token inválido o expirado');
    }

    const payload: JwtPayload = {
      sub: tokenRecord.user.id,
      uuid: tokenRecord.user.uuid,
      email: tokenRecord.user.email,
      companyId: tokenRecord.company.id,
      companyUuid: tokenRecord.company.uuid,
      role: '',
      modules: [],
    };

    const accessToken = this.jwtService.sign(payload);

    await this.userTokenService.updateLastUsedAt(tokenRecord.id);

    return {
      accessToken,
      expiresIn: 3600,
    };
  }
}
