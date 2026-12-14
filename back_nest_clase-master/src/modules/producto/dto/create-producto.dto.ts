import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateProductoDto {
  @ApiProperty({ maxLength: 250, example: 'Teclado' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(250)
  nombre!: string;

  @ApiProperty({ minimum: 0, example: 39.99 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  precio!: number;

  @ApiProperty({ minimum: 0, example: 12 })
  @IsInt()
  @Min(0)
  stock!: number;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  imagen?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string | null;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  estado?: boolean;

  @ApiProperty({ description: 'Identificador de la categoría', minimum: 1 })
  @IsInt()
  @Min(1)
  categoriaId!: number;
}
