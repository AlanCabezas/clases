import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { ProductoService } from './producto.service';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiTags('producto')
@Controller('producto')
export class ProductoController {
  constructor(private readonly productoService: ProductoService) {}

  @Post()
  create(@Body() dto: CreateProductoDto) {
    return this.productoService.create(dto);
  }

  @Get()
  findAll() {
    return this.productoService.findAll();
  }

  @Get('back')
  async backend(@Req() req: Request) {
    const builder = this.productoService.queryBuilder('productos');
    builder.leftJoinAndSelect('productos.categoria', 'categoria');

    if (typeof req.query.q === 'string' && req.query.q.trim()) {
      builder.where('productos.nombre LIKE :q', {
        q: `%${req.query.q.trim()}%`,
      });
    }

    if (typeof req.query.categoryId === 'string') {
      const categoryId = Number.parseInt(req.query.categoryId, 10);
      if (Number.isFinite(categoryId) && categoryId > 0) {
        builder.andWhere('categoria.id = :categoryId', { categoryId });
      }
    }

    const sort =
      typeof req.query.sort === 'string'
        ? req.query.sort.toLowerCase()
        : undefined;
    if (sort === 'asc' || sort === 'desc') {
      builder.orderBy(
        'productos.precio',
        sort.toUpperCase() as 'ASC' | 'DESC',
      );
    }

    const requestedPage =
      typeof req.query.page === 'string'
        ? Number.parseInt(req.query.page, 10)
        : 1;
    const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = 2;
    const total = await builder.getCount();

    builder.offset((page - 1) * limit).limit(limit);

    return {
      data: await builder.getMany(),
      total,
      page,
      last_page: Math.ceil(total / limit),
    };
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.productoService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductoDto,
  ) {
    return this.productoService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.productoService.remove(id);
  }
}
