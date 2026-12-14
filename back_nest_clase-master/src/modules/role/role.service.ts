import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { Role } from './entities/role.entity';

@Injectable()
export class RoleService {
  constructor(
    @InjectRepository(Role) private readonly roleRepository: Repository<Role>,
  ) {}

  async create(dto: CreateRoleDto) {
    if (await this.roleRepository.findOneBy({ nombre: dto.nombre })) {
      throw new ConflictException('Ya existe un rol con ese nombre.');
    }
    return this.roleRepository.save(this.roleRepository.create(dto));
  }

  findAll() {
    return this.roleRepository.find();
  }

  async findOne(id: number) {
    const role = await this.roleRepository.findOneBy({ id });
    if (!role) {
      throw new NotFoundException(`No existe el rol ${id}.`);
    }
    return role;
  }

  async update(id: number, dto: UpdateRoleDto) {
    const role = await this.findOne(id);
    if (
      dto.nombre &&
      dto.nombre !== role.nombre &&
      (await this.roleRepository.findOneBy({ nombre: dto.nombre }))
    ) {
      throw new ConflictException('Ya existe un rol con ese nombre.');
    }
    Object.assign(role, dto);
    return this.roleRepository.save(role);
  }

  async remove(id: number) {
    const role = await this.findOne(id);
    await this.roleRepository.remove(role);
    return { id, deleted: true };
  }
}
