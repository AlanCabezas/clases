import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { Cliente } from './entities/cliente.entity';

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
  ) {}

  async create(dto: CreateClienteDto) {
    if (
      dto.email &&
      (await this.clienteRepository.findOneBy({ email: dto.email }))
    ) {
      throw new ConflictException('Ya existe un cliente con ese correo.');
    }
    if (
      dto.dni &&
      (await this.clienteRepository.findOneBy({ dni: dto.dni }))
    ) {
      throw new ConflictException('Ya existe un cliente con ese DNI.');
    }
    return this.clienteRepository.save(this.clienteRepository.create(dto));
  }

  buscar(buscar: string) {
    return this.clienteRepository
      .createQueryBuilder('cliente')
      .where('cliente.dni LIKE :buscar', { buscar: `%${buscar}%` })
      .orWhere('cliente.nombre LIKE :buscar', { buscar: `%${buscar}%` })
      .getMany();
  }

  findAll() {
    return this.clienteRepository.find();
  }

  async findOne(id: number) {
    const cliente = await this.clienteRepository.findOneBy({ id });
    if (!cliente) {
      throw new NotFoundException(`No existe el cliente ${id}.`);
    }
    return cliente;
  }

  async update(id: number, dto: UpdateClienteDto) {
    const cliente = await this.findOne(id);
    if (
      dto.email &&
      dto.email !== cliente.email &&
      (await this.clienteRepository.findOneBy({ email: dto.email }))
    ) {
      throw new ConflictException('Ya existe un cliente con ese correo.');
    }
    Object.assign(cliente, dto);
    return this.clienteRepository.save(cliente);
  }

  async remove(id: number) {
    const cliente = await this.clienteRepository.findOne({
      where: { id },
      relations: { pedidos: true },
    });
    if (!cliente) {
      throw new NotFoundException(`No existe el cliente ${id}.`);
    }
    if (cliente.pedidos.length > 0) {
      throw new ConflictException(
        'No se puede eliminar un cliente que tiene pedidos.',
      );
    }
    await this.clienteRepository.remove(cliente);
    return { id, deleted: true };
  }
}
