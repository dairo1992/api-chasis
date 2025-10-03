import { IsString, IsEmail, MinLength, IsNotEmpty } from 'class-validator';

export class RegisterAuthDto {
    @IsString()
    @IsNotEmpty()
    firstName: string;

    @IsString()
    @IsNotEmpty()
    lastName: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
    password: string;

    @IsString()
    @IsNotEmpty()
    companyName: string;
}
