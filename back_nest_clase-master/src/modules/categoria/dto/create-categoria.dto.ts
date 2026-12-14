import { IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCategoriaDto {
  @ApiProperty({
    description: 'Nombre de la categoría',
    maxLength: 100,
    example: 'Ropa',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombre!: string;

  @ApiProperty({
    description: 'Detalle de la categoría',
    maxLength: 500,
    example: 'Ropa para dama',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  detalle_string!: string;
}
