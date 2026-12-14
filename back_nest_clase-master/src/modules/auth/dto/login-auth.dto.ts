import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { User } from '../interfaces/user.interface';

export class LoginAuthDto implements User {
  @ApiProperty({
    description: 'Correo electrónico de la cuenta',
    example: 'usuario@ejemplo.com',
  })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Contraseña de la cuenta',
    minLength: 6,
    maxLength: 72,
  })
  @MinLength(6)
  @MaxLength(72)
  @IsNotEmpty()
  password!: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;
}
