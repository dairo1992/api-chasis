import {
  IsString,
  IsEmail,
  MinLength,
  IsNotEmpty,
  IsUUID,
} from 'class-validator';

export class CreateUserDto {
  @IsString({ message: 'El nombre debe ser texto' })
  @IsNotEmpty({ message: 'El nombre no puede estar vacío' })
  firstName: string;

  @IsString({ message: 'El apellido debe ser texto' })
  @IsNotEmpty({ message: 'El apellido no puede estar vacío' })
  lastName: string;

  @IsEmail({}, { message: 'El formato del correo electrónico no es válido' })
  @IsNotEmpty({ message: 'El correo electrónico no puede estar vacío' })
  email: string;

  @IsString()
  @MinLength(8, { message: 'La contraseña debe tener al menos 8 caracteres' })
  password: string;

  @IsUUID('4', { message: 'El formato del UUID de la empresa no es válido' })
  @IsNotEmpty({ message: 'El UUID de la empresa no puede estar vacío' })
  companyUuid: string;
}
