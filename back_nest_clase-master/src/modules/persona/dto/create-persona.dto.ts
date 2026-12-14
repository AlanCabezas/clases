import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePersonaDto {
  @ApiProperty({ maxLength: 100, example: 'Juan' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre!: string;

  @ApiProperty({ maxLength: 100, example: 'Pérez' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  apellido!: string;

  @ApiPropertyOptional({ maxLength: 30, example: '+1 555 0100' })
  @IsOptional()
  @IsString()
  @MaxLength(30)
  telefono?: string | null;

  @ApiPropertyOptional({ maxLength: 255, example: 'Calle 1, Ciudad' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  direccion?: string | null;

  @ApiPropertyOptional({
    description: 'Usuario relacionado con esta persona',
    minimum: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  userId?: number | null;
}
