import {
  IsEmail,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'Nombre del usuario',
    maxLength: 100,
    example: 'Juan Pérez',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    description: 'Correo electrónico',
    maxLength: 255,
    example: 'usuario@ejemplo.com',
  })
  @IsEmail()
  @MaxLength(255)
  email!: string;

  @ApiProperty({
    description: 'Contraseña de al menos 6 caracteres',
    minLength: 6,
    maxLength: 72,
  })
  @IsString()
  @MinLength(6)
  @MaxLength(72)
  password!: string;

  @ApiProperty({
    description: 'Edad del usuario',
    minimum: 0,
    maximum: 150,
    example: 25,
  })
  @IsInt()
  @Min(0)
  @Max(150)
  age!: number;

  @ApiPropertyOptional({ description: 'Rol asignado al usuario', minimum: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  roleId?: number | null;
}
