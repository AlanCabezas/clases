import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from '../categoria/entities/categoria.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';

@Injectable()
export class ProductoService {
  constructor(
    @InjectRepository(Producto)
    private readonly productoRepository: Repository<Producto>,
    @InjectRepository(Categoria)
    private readonly categoriaRepository: Repository<Categoria>,
  ) {}

  queryBuilder(alias: string) {
    return this.productoRepository.createQueryBuilder(alias);
  }

  async create(dto: CreateProductoDto) {
    const { categoriaId, ...data } = dto;
    const categoria = await this.findCategory(categoriaId);
    const producto = this.productoRepository.create({ ...data, categoria });
    return this.productoRepository.save(producto);
  }

  findAll() {
    return this.productoRepository.find({ relations: { categoria: true } });
  }

  async findOne(id: number) {
    const producto = await this.productoRepository.findOne({
      where: { id },
      relations: { categoria: true },
    });
    if (!producto) {
      throw new NotFoundException(`No existe el producto ${id}.`);
    }
    return producto;
  }

  async update(id: number, dto: UpdateProductoDto) {
    const producto = await this.findOne(id);
    const { categoriaId, ...updates } = dto;
    Object.assign(producto, updates);
    if (categoriaId !== undefined) {
      producto.categoria = await this.findCategory(categoriaId);
    }
    return this.productoRepository.save(producto);
  }

  async remove(id: number) {
    const producto = await this.findOne(id);
    await this.productoRepository.remove(producto);
    return { id, deleted: true };
  }

  private async findCategory(id: number) {
    const categoria = await this.categoriaRepository.findOneBy({ id });
    if (!categoria) {
      throw new NotFoundException(`No existe la categoría ${id}.`);
    }
    return categoria;
  }
}
