import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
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
    const detalles = this.buildDetails(dto.productoIds, productos);
    await this.reserveStock(detalles);
    const pedido = this.pedidoRepository.create({
      cliente,
      productos,
      estado: dto.estado ?? 'pendiente',
      total: this.calculateDetailsTotal(detalles),
      detalles,
    });
    return this.pedidoRepository.save(pedido);
  }

  findAll() {
    return this.pedidoRepository.find({
      relations: { cliente: true, productos: true },
      order: { id: 'ASC' },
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
    if (pedido.detalles?.length) {
      for (const detalle of pedido.detalles) {
        const producto = await this.productoRepository.findOneBy({ id: detalle.id });
        if (producto) {
          producto.stock += detalle.cantidad;
          await this.productoRepository.save(producto);
        }
      }
    }
    if (dto.clienteId !== undefined) {
      pedido.cliente = await this.findClient(dto.clienteId);
    }
    if (dto.productoIds !== undefined) {
      pedido.productos = await this.findProducts(dto.productoIds);
      const detalles = this.buildDetails(dto.productoIds, pedido.productos);
      await this.reserveStock(detalles);
      pedido.detalles = detalles;
      pedido.total = this.calculateDetailsTotal(detalles);
    }
    if (dto.estado !== undefined) {
      pedido.estado = dto.estado;
    }
    return this.pedidoRepository.save(pedido);
  }

  async remove(id: number) {
    const pedido = await this.findOne(id);
    for (const detalle of pedido.detalles ?? []) {
      const producto = await this.productoRepository.findOneBy({ id: detalle.id });
      if (producto) {
        producto.stock += detalle.cantidad;
        await this.productoRepository.save(producto);
      }
    }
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
    const quantities = new Map(
      ids.map((id) => [id, ids.filter((value) => value === id).length]),
    );
    const repeated = productos.flatMap((producto) =>
      Array.from({ length: quantities.get(producto.id) ?? 0 }, () => producto),
    );
    return repeated;
  }

  private calculateTotal(productos: Producto[]) {
    const amount = productos.reduce(
      (total, producto) => total + producto.precio,
      0,
    );
    return Math.round(amount * 100) / 100;
  }

  private buildDetails(ids: number[], productos: Producto[]) {
    const counts = new Map<number, number>();
    for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);

    return productos.map((producto) => ({
      id: producto.id,
      nombre: producto.nombre,
      cantidad: counts.get(producto.id) ?? 0,
      precio: producto.precio,
    })).filter((detalle) => detalle.cantidad > 0);
  }

  private calculateDetailsTotal(
    detalles: { cantidad: number; precio: number }[],
  ) {
    return Math.round(
      detalles.reduce(
        (total, detalle) => total + detalle.precio * detalle.cantidad,
        0,
      ) * 100,
    ) / 100;
  }

  private async reserveStock(
    detalles: { id: number; cantidad: number }[],
  ) {
    for (const detalle of detalles) {
      const producto = await this.productoRepository.findOneBy({
        id: detalle.id,
      });
      if (!producto) {
        throw new NotFoundException(`No existe el producto ${detalle.id}.`);
      }
      if (producto.stock < detalle.cantidad) {
        throw new BadRequestException(
          `Stock insuficiente para ${producto.nombre}. Disponible: ${producto.stock}.`,
        );
      }
    }
    for (const detalle of detalles) {
      const producto = await this.productoRepository.findOneBy({
        id: detalle.id,
      });
      if (producto) {
        producto.stock -= detalle.cantidad;
        await this.productoRepository.save(producto);
      }
    }
  }
}
