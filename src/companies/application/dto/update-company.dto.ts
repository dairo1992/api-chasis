import { PartialType } from '@nestjs/mapped-types';
import { IsEmail, IsOptional, IsString, IsUrl } from 'class-validator';

/**
 * DTO base con los campos comunes de una empresa.
 * Se usa para que UpdateCompanyDto pueda heredar de él.
 */
class CompanyBaseDto {
  @IsString()
  @IsOptional()
  name?: string;
  
  @IsString()
  @IsOptional()
  legalName?: string;

  @IsString()
  @IsOptional()
  taxId?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsUrl()
  @IsOptional()
  website?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  city?: string;
  
  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  postalCode?: string;
}

/**
 * DTO para actualizar una empresa.
 * Hereda todas las propiedades de CompanyBaseDto como opcionales.
 */
export class UpdateCompanyDto extends PartialType(CompanyBaseDto) {}

