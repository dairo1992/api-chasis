import {
  IsEmail,
  IsString,
  MinLength,
  IsNotEmpty,
  IsUUID,
} from 'class-validator';

export class LoginAuthDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  password: string;

  @IsUUID()
  @IsNotEmpty()
  companyUuid: string;
}
