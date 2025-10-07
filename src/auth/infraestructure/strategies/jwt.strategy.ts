import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { ModuleRef } from '@nestjs/core';
import { UsersService } from 'src/users/application/users.service';
import { TenancyService } from 'src/tenancy/application/tenancy.service';
import { JwtPayload } from 'src/auth/domain/interfaces/jwt-payload.interface';
import { log } from 'console';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly moduleRef: ModuleRef,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'fallback-secret-key',
      passReqToCallback: false,
    });
  }

  async validate(payload: JwtPayload) {
    const { sub: userId, companyId } = payload;
    console.log(`USUARIO->${userId}`);

    // Verificar que el usuario exista
    const user = await this.usersService.findOneById(userId);
    if (!user) {
      throw new UnauthorizedException('Token no válido');
    }

    // Verificar que el usuario siga perteneciendo a la empresa del token
    const isUserInCompany = await this.usersService.isUserActiveInCompany(userId, companyId);
    if (!isUserInCompany) {
      throw new UnauthorizedException('Acceso a la empresa revocado');
    }

    // Obtener TenancyService de forma lazy (REQUEST-scoped)
    try {
      const tenancyService = await this.moduleRef.resolve(TenancyService);
      tenancyService.setTenant({ id: companyId });
    } catch (error) {
      console.error('Error al resolver TenancyService:', error);
    }

    // Devolvemos el payload completo que estará disponible en `req.user`
    return payload;
  }
}