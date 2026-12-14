import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Role } from '../role/entities/role.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>,
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const existingUser = await this.userRepository.findOneBy({
      email: createUserDto.email,
    });
    if (existingUser) {
      throw new ConflictException('Ya existe una cuenta con ese correo.');
    }
    const { roleId, ...userData } = createUserDto;
    const user = this.userRepository.create({
      ...userData,
      password: await bcrypt.hash(userData.password, 10),
    });
    if (roleId != null) {
      user.role = await this.findRole(roleId);
    }
    return this.toPublicUser(await this.userRepository.save(user));
  }

  async findAll() {
    return (await this.userRepository.find({ relations: { role: true } })).map((user) =>
      this.toPublicUser(user),
    );
  }

  async findOne(id: number) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { role: true },
    });
    if (!user) {
      throw new NotFoundException(`No existe el usuario ${id}.`);
    }
    return this.toPublicUser(user);
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { role: true },
    });
    if (!user) {
      throw new NotFoundException(`No existe el usuario ${id}.`);
    }
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userRepository.findOneBy({
        email: updateUserDto.email,
      });
      if (existingUser) {
        throw new ConflictException('Ya existe una cuenta con ese correo.');
      }
    }
    const { roleId, ...updates } = updateUserDto;
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    Object.assign(user, updates);
    if (roleId !== undefined) {
      user.role = roleId === null ? null : await this.findRole(roleId);
    }
    return this.toPublicUser(await this.userRepository.save(user));
  }

  async remove(id: number) {
    const user = await this.userRepository.findOneBy({ id });
    if (!user) {
      throw new NotFoundException(`No existe el usuario ${id}.`);
    }
    await this.userRepository.remove(user);
    return { id, deleted: true };
  }

  private toPublicUser(user: User) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      age: user.age,
      roleId: user.role?.id ?? user.roleId ?? null,
    };
  }

  private async findRole(id: number) {
    const role = await this.roleRepository.findOneBy({ id });
    if (!role) {
      throw new NotFoundException(`No existe el rol ${id}.`);
    }
    return role;
  }
}
