import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { LoginAuthDto } from './login-auth.dto';
import { CreateUserDto } from '../../users/dto/create-user.dto';

export class RegisterAuthDto
  extends LoginAuthDto
  implements Pick<CreateUserDto, 'name' | 'age'>
{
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
    description: 'Edad del usuario',
    minimum: 0,
    maximum: 150,
    example: 25,
  })
  @IsInt()
  @Min(0)
  @Max(150)
  age!: number;
}
