import { Controller, Post, Body, Get, UseGuards, Request } from '@nestjs/common';
import { RegisterAuthDto } from '../../application/dto/register-auth.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { AuthService } from 'src/auth/application/auth.service';
import { LoginAuthDto } from 'src/auth/application/dto/login-auth.dto';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('register')
    async register(@Body() registerDto: RegisterAuthDto) {
        return this.authService.register(registerDto);
    }

    @Post('login')
    async login(@Body() loginDto: LoginAuthDto) {
        return this.authService.login(loginDto);
    }

    @UseGuards(JwtAuthGuard)
    @Get('profile')
    getProfile(@Request() req) {
        // req.user es el payload del JWT validado por JwtStrategy
        return "req.user";
    }
}
