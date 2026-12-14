import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthEmailService } from './auth-email.service';
import { ConfigService } from '../../config/config.service';

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: {
    create: jest.Mock;
    findOneBy: jest.Mock;
    save: jest.Mock;
    createQueryBuilder: jest.Mock;
  };
  let jwtService: { sign: jest.Mock };
  let emailService: {
    assertConfigured: jest.Mock;
    sendPasswordReset: jest.Mock;
  };
  let configService: { getOptional: jest.Mock };

  beforeEach(async () => {
    userRepository = {
      create: jest.fn((user) => user),
      findOneBy: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(),
    };
    jwtService = { sign: jest.fn().mockReturnValue('signed-token') };
    emailService = {
      assertConfigured: jest.fn(),
      sendPasswordReset: jest.fn(),
    };
    configService = { getOptional: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: jwtService },
        { provide: getRepositoryToken(User), useValue: userRepository },
        { provide: AuthEmailService, useValue: emailService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('hashes and persists a new user without returning the password', async () => {
    userRepository.findOneBy.mockResolvedValue(null);
    userRepository.save.mockImplementation(async (user) => ({
      id: 1,
      ...user,
    }));

    const response = await service.funRegister({
      name: 'Juan Pérez',
      email: 'usuario@ejemplo.com',
      age: 25,
      password: 'secreto123',
    });

    const savedUser = userRepository.save.mock.calls[0][0];
    expect(savedUser.password).not.toBe('secreto123');
    await expect(
      bcrypt.compare('secreto123', savedUser.password),
    ).resolves.toBe(true);
    expect(response).toEqual({
      token: 'signed-token',
      user: {
        id: 1,
        name: 'Juan Pérez',
        email: 'usuario@ejemplo.com',
        age: 25,
        roleId: null,
      },
    });
    expect(response.user).not.toHaveProperty('password');
  });

  it('rejects registration when the email is already in use', async () => {
    userRepository.findOneBy.mockResolvedValue({
      id: 1,
      email: 'usuario@ejemplo.com',
    });

    await expect(
      service.funRegister({
        name: 'Juan Pérez',
        email: 'usuario@ejemplo.com',
        age: 25,
        roleId: null,
        password: 'secreto123',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(userRepository.save).not.toHaveBeenCalled();
  });

  it('authenticates a user with a valid password', async () => {
    const password = await bcrypt.hash('secreto123', 4);
    const user = {
      id: 1,
      name: 'Juan Pérez',
      email: 'usuario@ejemplo.com',
      age: 25,
      password,
    };
    const queryBuilder = {
      addSelect: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue(user),
    };
    userRepository.createQueryBuilder.mockReturnValue(queryBuilder);

    await expect(
      service.login({ email: user.email, password: 'secreto123' }),
    ).resolves.toEqual({
      token: 'signed-token',
      user: {
        id: 1,
        name: 'Juan Pérez',
        email: 'usuario@ejemplo.com',
        age: 25,
        roleId: null,
      },
    });
    expect(queryBuilder.addSelect).toHaveBeenCalledWith('user.password');
    expect(queryBuilder.leftJoinAndSelect).toHaveBeenCalledWith(
      'user.role',
      'role',
    );
    expect(queryBuilder.where).toHaveBeenCalledWith('user.email = :email', {
      email: user.email,
    });
  });

  it('creates a longer-lived session when remember me is enabled', async () => {
    const user = {
      id: 1,
      name: 'Juan Pérez',
      email: 'usuario@ejemplo.com',
      age: 25,
      password: await bcrypt.hash('secreto123', 4),
    };
    userRepository.createQueryBuilder.mockReturnValue({
      addSelect: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue(user),
    });

    await service.login({
      email: user.email,
      password: 'secreto123',
      rememberMe: true,
    });

    expect(jwtService.sign).toHaveBeenCalledWith(
      { email: user.email, id: user.id },
      { expiresIn: '30d' },
    );
  });

  it('sends a reset link while storing only a hashed, expiring token', async () => {
    const user = {
      id: 1,
      email: 'usuario@ejemplo.com',
      passwordResetTokenHash: null as string | null,
      passwordResetExpiresAt: null as Date | null,
    };
    userRepository.findOneBy.mockResolvedValue(user);
    userRepository.save.mockImplementation(async (savedUser) => savedUser);
    configService.getOptional.mockReturnValue('http://localhost:4200');

    await expect(
      service.forgotPassword({ email: user.email }),
    ).resolves.toHaveProperty('message');

    const sentUrl = emailService.sendPasswordReset.mock.calls[0][1] as string;
    const token = new URL(sentUrl).searchParams.get('token');
    expect(token).toHaveLength(64);
    expect(user.passwordResetTokenHash).toHaveLength(64);
    expect(user.passwordResetTokenHash).not.toBe(token);
    expect(user.passwordResetExpiresAt!.getTime()).toBeGreaterThan(Date.now());
  });

  it('resets the password and consumes the recovery token', async () => {
    const token = 'one-time-reset-token';
    const user = {
      id: 1,
      password: await bcrypt.hash('old-password', 4),
      passwordResetTokenHash: 'token-hash',
      passwordResetExpiresAt: new Date(Date.now() + 60_000),
    };
    const queryBuilder = {
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue(user),
    };
    userRepository.createQueryBuilder.mockReturnValue(queryBuilder);

    await service.resetPassword({ token, newPassword: 'new-password' });

    expect(user.passwordResetTokenHash).toBeNull();
    expect(user.passwordResetExpiresAt).toBeNull();
    await expect(bcrypt.compare('new-password', user.password)).resolves.toBe(true);
    expect(queryBuilder.where.mock.calls[0][1].tokenHash).not.toBe(token);
  });

  it('rejects an incorrect password', async () => {
    const user = {
      id: 1,
      name: 'Juan Pérez',
      email: 'usuario@ejemplo.com',
      age: 25,
      password: await bcrypt.hash('secreto123', 4),
    };
    userRepository.createQueryBuilder.mockReturnValue({
      addSelect: jest.fn().mockReturnThis(),
      leftJoinAndSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue(user),
    });

    await expect(
      service.login({ email: user.email, password: 'incorrecta' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
