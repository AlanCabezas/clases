import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  ArrayNotEmpty,
} from 'class-validator';

export class CreatePedidoDto {
  @ApiProperty({ description: 'Identificador del cliente', minimum: 1 })
  @IsInt()
  @IsPositive()
  clienteId!: number;

  @ApiProperty({
    description: 'Productos incluidos en el pedido',
    type: [Number],
    minItems: 1,
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsInt({ each: true })
  @IsPositive({ each: true })
  productoIds!: number[];

  @ApiPropertyOptional({
    enum: ['pendiente', 'pagado', 'enviado', 'cancelado'],
    default: 'pendiente',
  })
  @IsOptional()
  @IsIn(['pendiente', 'pagado', 'enviado', 'cancelado'])
  estado?: string;
}
