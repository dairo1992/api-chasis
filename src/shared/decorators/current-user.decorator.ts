import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '../../auth/domain/interfaces/jwt-payload.interface';

/**
 * Decorador personalizado para extraer el objeto `user` (payload del JWT)
 * de la solicitud (`request`).
 *
 * @example
 * someMethod(@CurrentUser() user: JwtPayload) {
 * console.log(user.email);
 * }
 */
export const CurrentUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): JwtPayload => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

