import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Cliente } from '../cliente/entities/cliente.entity';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { UpdatePedidoDto } from './dto/update-pedido.dto';
import { Pedido } from './entities/pedido.entity';
import { Producto } from '../producto/entities/producto.entity';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Pedido)
    private readonly pedidoRepository: Repository<Pedido>,
    @InjectRepository(Cliente)
    private readonly clienteRepository: Repository<Cliente>,
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
  ) {}

  async create(dto: CreatePedidoDto) {
    const cliente = await this.findClient(dto.clienteId);
    const productos = await this.findProducts(dto.productoIds);
    const pedido = this.pedidoRepository.create({
      cliente,
      productos,
      estado: dto.estado ?? 'pendiente',
      total: this.calculateTotal(productos),
    });
    return this.pedidoRepository.save(pedido);
  }

  findAll() {
    return this.pedidoRepository.find({
      relations: { cliente: true, productos: true },
    });
  }

  async findOne(id: number) {
    const pedido = await this.pedidoRepository.findOne({
      where: { id },
      relations: { cliente: true, productos: true },
    });
    if (!pedido) {
      throw new NotFoundException(`No existe el pedido ${id}.`);
    }
    return pedido;
  }

  async update(id: number, dto: UpdatePedidoDto) {
    const pedido = await this.findOne(id);
    if (dto.clienteId !== undefined) {
      pedido.cliente = await this.findClient(dto.clienteId);
    }
    if (dto.productoIds !== undefined) {
      pedido.productos = await this.findProducts(dto.productoIds);
      pedido.total = this.calculateTotal(pedido.productos);
    }
    if (dto.estado !== undefined) {
      pedido.estado = dto.estado;
    }
    return this.pedidoRepository.save(pedido);
  }

  async remove(id: number) {
    const pedido = await this.findOne(id);
    await this.pedidoRepository.remove(pedido);
    return { id, deleted: true };
  }

  private async findClient(id: number) {
    const cliente = await this.clienteRepository.findOneBy({ id });
    if (!cliente) {
      throw new NotFoundException(`No existe el cliente ${id}.`);
    }
    return cliente;
  }

  private async findProducts(ids: number[]) {
    const uniqueIds = [...new Set(ids)];
    const productos = await this.productoRepository.findBy({
      id: In(uniqueIds),
    });
    if (productos.length !== uniqueIds.length) {
      throw new NotFoundException('Uno o más productos del pedido no existen.');
    }
    return productos;
  }

  private calculateTotal(productos: Producto[]) {
    const amount = productos.reduce(
      (total, producto) => total + producto.precio,
      0,
    );
    return Math.round(amount * 100) / 100;
  }
}
