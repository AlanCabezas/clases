import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { RegisterAuthDto } from './dto/register-auth.dto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { AuthService } from './auth.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ForgotPasswordAuthDto } from './dto/forgot-password-auth.dto';
import { ResetPasswordAuthDto } from './dto/reset-password-auth.dto';
import { ChangePasswordAuthDto } from './dto/change-password-auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import type { Request } from 'express';

type AuthenticatedRequest = Request & { user: { id: number } };

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  //constructor(){} //inyeccion de dependencias
  constructor(private authService: AuthService) {}
  @Post('register')
  registerUser(@Body() userObj: RegisterAuthDto) {
    return this.authService.funRegister(userObj);
  }

  @Post('login')
  login(@Body() credenciales: LoginAuthDto) {
    return this.authService.login(credenciales);
  }

  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordAuthDto) {
    return this.authService.forgotPassword(dto);
  }

  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordAuthDto) {
    return this.authService.resetPassword(dto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('change-password')
  changePassword(
    @Req() request: AuthenticatedRequest,
    @Body() dto: ChangePasswordAuthDto,
  ) {
    return this.authService.changePassword(request.user.id, dto);
  }
}
