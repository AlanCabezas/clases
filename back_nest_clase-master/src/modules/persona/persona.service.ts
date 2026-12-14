import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { CreatePersonaDto } from './dto/create-persona.dto';
import { UpdatePersonaDto } from './dto/update-persona.dto';
import { Persona } from './entities/persona.entity';

@Injectable()
export class PersonaService {
  constructor(
    @InjectRepository(Persona)
    private readonly personaRepository: Repository<Persona>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {}

  async create(dto: CreatePersonaDto) {
    const { userId, ...data } = dto;
    const persona = this.personaRepository.create(data);
    if (userId != null) {
      persona.user = await this.findAvailableUser(userId);
    }
    return this.toResponse(await this.personaRepository.save(persona));
  }

  async findAll() {
    return (await this.personaRepository.find()).map((persona) =>
      this.toResponse(persona),
    );
  }

  async findOne(id: number) {
    const persona = await this.personaRepository.findOneBy({ id });
    if (!persona) {
      throw new NotFoundException(`No existe la persona ${id}.`);
    }
    return this.toResponse(persona);
  }

  async update(id: number, dto: UpdatePersonaDto) {
    const persona = await this.personaRepository.findOne({
      where: { id },
      relations: { user: true },
    });
    if (!persona) {
      throw new NotFoundException(`No existe la persona ${id}.`);
    }

    const { userId, ...updates } = dto;
    Object.assign(persona, updates);
    if (userId !== undefined) {
      persona.user =
        userId === null ? null : await this.findAvailableUser(userId, id);
    }
    return this.toResponse(await this.personaRepository.save(persona));
  }

  async remove(id: number) {
    const persona = await this.personaRepository.findOneBy({ id });
    if (!persona) {
      throw new NotFoundException(`No existe la persona ${id}.`);
    }
    await this.personaRepository.remove(persona);
    return { id, deleted: true };
  }

  private async findAvailableUser(userId: number, currentPersonaId?: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: { persona: true },
    });
    if (!user) {
      throw new NotFoundException(`No existe el usuario ${userId}.`);
    }
    if (user.persona && user.persona.id !== currentPersonaId) {
      throw new ConflictException(
        'El usuario ya está asociado a otra persona.',
      );
    }
    return user;
  }

  private toResponse(persona: Persona) {
    return {
      id: persona.id,
      nombre: persona.nombre,
      apellido: persona.apellido,
      telefono: persona.telefono,
      direccion: persona.direccion,
      userId: persona.user?.id ?? persona.userId ?? null,
    };
  }
}
