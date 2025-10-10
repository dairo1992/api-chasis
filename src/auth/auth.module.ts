import { Global, Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './infraestructure/controllers/auth.controller';
import { AuthService } from './application/auth.service';
import { JwtStrategy } from './infraestructure/strategies/jwt.strategy';
import { UsersModule } from '../users/users.module';
import { CompaniesModule } from '../companies/companies.module';
import { RolesModule } from 'src/roles/roles.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyUser } from 'src/companies/domain/entities/company-user.entity';
import { UserSession } from './domain/entities/user-session.entity';
import { UserToken } from './domain/entities/user-token.entity';
import { UserTokenService } from './application/user-token.service';
import { UserSessionService } from './application/user-session.service';
import { UtilsModule } from '../shared/utils/utils.module';
import { UserCompanyRole } from 'src/companies/domain/entities/user-company-role.entity';

@Global()
@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret:
          configService.get<string>('JWT_SECRET') || 'fallback-secret-key',
        signOptions: {
          expiresIn: configService.get<string>('JWT_EXPIRES_IN') || '1h',
        },
      }),
      inject: [ConfigService],
    }),
    UsersModule,
    CompaniesModule,
    RolesModule,
    TypeOrmModule.forFeature([CompanyUser, UserSession, UserToken, UserCompanyRole]),
    UtilsModule,
    // NO importes TenancyModule aquí para evitar dependencias circulares
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, UserTokenService, UserSessionService],
  exports: [
    AuthService,
    JwtStrategy,
    PassportModule,
    JwtModule,
    UserTokenService,
    UserSessionService,
  ],
})
export class AuthModule {}
