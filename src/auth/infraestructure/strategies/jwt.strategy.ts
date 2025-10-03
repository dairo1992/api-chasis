import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import {
  ExtractJwt,
  Strategy,
  StrategyOptionsWithoutRequest,
} from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { TenancyService } from 'src/tenancy/application/tenancy.service';
import { UsersService } from 'src/users/application/users.service';
import { JwtPayload } from 'src/auth/domain/interfaces/jwt-payload.interface';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
    private readonly tenancyService: TenancyService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'fallback-secret', // Provide a fallback or ensure it's always defined
    } as StrategyOptionsWithoutRequest); // Cast to StrategyOptionsWithoutRequest
  }
  async validate(payload: JwtPayload) {
    const { sub: userId, companyId } = payload;

    // Verificar que el usuario exista
    const user = await this.usersService.findOneById(userId);
    if (!user) {
      throw new UnauthorizedException('Token no válido');
    }

    // Verificar que el usuario siga perteneciendo a la empresa del token
    const isUserInCompany = await this.usersService.isUserActiveInCompany(
      userId,
      companyId,
    );
    if (!isUserInCompany) {
      throw new UnauthorizedException('Acceso a la empresa revocado');
    }

    // Inyectar el tenant actual en el scope de la solicitud
    this.tenancyService.setTenant({ id: companyId });

    // Devolvemos el payload sin la contraseña u otros datos sensibles
    // Esto estará disponible en `req.user` en los controladores
    return payload;
  }
}
