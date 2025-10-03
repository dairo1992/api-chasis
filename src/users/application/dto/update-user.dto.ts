import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';


/**
 * UpdateUserDto extiende CreateUserDto usando PartialType.
 * Esto hace que todas las propiedades de CreateUserDto sean opcionales.
 * No es necesario redeclarar las propiedades aquí.
 * Puedes añadir propiedades adicionales que solo existan en la actualización si es necesario.
 */
export class UpdateUserDto extends PartialType(CreateUserDto) { }
