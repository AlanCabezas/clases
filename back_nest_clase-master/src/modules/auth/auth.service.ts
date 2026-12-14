import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { LoginAuthDto } from './dto/login-auth.dto';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { RegisterAuthDto } from './dto/register-auth.dto';
import * as bcrypt from 'bcrypt';
import { AuthEmailService } from './auth-email.service';
import { ChangePasswordAuthDto } from './dto/change-password-auth.dto';
import { ForgotPasswordAuthDto } from './dto/forgot-password-auth.dto';
import { ResetPasswordAuthDto } from './dto/reset-password-auth.dto';
import { ConfigService } from '../../config/config.service';

@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    @InjectRepository(User) private userRepository: Repository<User>,
    private readonly emailService: AuthEmailService,
    private readonly config: ConfigService,
  ) {}

  async funRegister(userData: RegisterAuthDto) {
    const existingUser = await this.userRepository.findOneBy({
      email: userData.email,
    });
    if (existingUser) {
      throw new ConflictException('Ya existe una cuenta con ese correo.');
    }

    const user = this.userRepository.create({
      ...userData,
      password: await bcrypt.hash(userData.password, 10),
    });
    const savedUser = await this.userRepository.save(user);

    return this.createAuthResponse(savedUser);
  }

  async login(credentials: LoginAuthDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.email = :email', { email: credentials.email })
      .getOne();

    if (
      !user?.password ||
      !(await bcrypt.compare(credentials.password, user.password))
    ) {
      throw new UnauthorizedException('Correo o contraseña incorrectos.');
    }

    return this.createAuthResponse(user, credentials.rememberMe ? '30d' : '1h');
  }

  async forgotPassword({ email }: ForgotPasswordAuthDto) {
    this.emailService.assertConfigured();
    const user = await this.userRepository.findOneBy({ email });
    if (user) {
      const token = randomBytes(32).toString('hex');
      user.passwordResetTokenHash = this.hashResetToken(token);
      user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
      await this.userRepository.save(user);

      const frontendUrl = this.config.getOptional('FRONTEND_URL') ?? 'http://localhost:4200';
      const resetUrl = new URL('/auth/reset-password', frontendUrl);
      resetUrl.searchParams.set('token', token);

      try {
        await this.emailService.sendPasswordReset(email, resetUrl.toString());
      } catch (error) {
        user.passwordResetTokenHash = null;
        user.passwordResetExpiresAt = null;
        await this.userRepository.save(user);
        throw error;
      }
    }

    return {
      message: 'Si el correo está registrado, recibirás un enlace para restablecer la contraseña.',
    };
  }

  async resetPassword({ token, newPassword }: ResetPasswordAuthDto) {
    const tokenHash = this.hashResetToken(token);
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordResetTokenHash')
      .addSelect('user.passwordResetExpiresAt')
      .where('user.passwordResetTokenHash = :tokenHash', { tokenHash })
      .andWhere('user.passwordResetExpiresAt > :now', { now: new Date() })
      .getOne();

    if (!user) {
      throw new BadRequestException('El enlace no es válido o ha caducado.');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await this.userRepository.save(user);
    return { message: 'La contraseña se restableció correctamente.' };
  }

  async changePassword(userId: number, { currentPassword, newPassword }: ChangePasswordAuthDto) {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.id = :userId', { userId })
      .getOne();

    if (
      !user?.password ||
      !(await bcrypt.compare(currentPassword, user.password))
    ) {
      throw new UnauthorizedException('La contraseña actual es incorrecta.');
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await this.userRepository.save(user);
    return { message: 'La contraseña se actualizó correctamente.' };
  }

  private createAuthResponse(user: User, expiresIn: '1h' | '30d' = '1h') {
    const token = this.jwtService.sign(
      { email: user.email, id: user.id },
      { expiresIn },
    );
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        age: user.age,
        roleId: user.role?.id ?? user.roleId ?? null,
      },
    };
  }

  private hashResetToken(token: string) {
    return createHash('sha256').update(token).digest('hex');
  }
}
