import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({
    description: 'Nombre único del rol',
    maxLength: 50,
    example: 'Administrador',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  nombre!: string;
}
