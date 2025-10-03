import { forwardRef, Global, Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TenancyModule } from 'src/tenancy/tenancy.module';
import { CompaniesModule } from 'src/companies/companies.module';
import { JwtStrategy } from './infraestructure/strategies/jwt.strategy';
import { AuthController } from './infraestructure/controllers/auth.controller';
import { AuthService } from './application/auth.service';

@Global()
@Module({
    imports: [
        ConfigModule.forRoot(),
        PassportModule.register({ defaultStrategy: 'jwt' }),
        JwtModule.registerAsync({
            imports: [ConfigModule],
            useFactory: async (configService: ConfigService) => ({
                secret: configService.get<string>('JWT_SECRET'),
                signOptions: { expiresIn: '1h' },
            }),
            inject: [ConfigService],
        }),
        UsersModule,
        CompaniesModule,
        TenancyModule,
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    // Exportamos los providers necesarios para que otros módulos los usen
    exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule { }