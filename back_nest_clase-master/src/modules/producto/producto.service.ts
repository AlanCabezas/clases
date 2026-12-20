import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Categoria } from '../categoria/entities/categoria.entity';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto } from './entities/producto.entity';
import { mkdir, unlink, writeFile } from 'fs/promises';
import { join, basename, extname } from 'path';
import { randomUUID } from 'crypto';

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

  async uploadImagen(file: Express.Multer.File, id: number) {
    const producto = await this.findOne(id);
    const previousImage = producto.imagen;
    const uploadsDirectory = join(process.cwd(), 'uploads');
    await mkdir(uploadsDirectory, { recursive: true });
    const extension = extname(file.originalname).toLowerCase();
    const filename = `${randomUUID()}${extension}`;
    await writeFile(join(uploadsDirectory, filename), file.buffer);

    producto.imagen = `/uploads/${filename}`;
    const savedProduct = await this.productoRepository.save(producto);

    if (previousImage?.startsWith('/uploads/')) {
      const previousFile = join(process.cwd(), 'uploads', basename(previousImage));
      await unlink(previousFile).catch(() => undefined);
    }

    return savedProduct;
  }

  private async findCategory(id: number) {
    const categoria = await this.categoriaRepository.findOneBy({ id });
    if (!categoria) {
      throw new NotFoundException(`No existe la categoría ${id}.`);
    }
    return categoria;
  }
}
