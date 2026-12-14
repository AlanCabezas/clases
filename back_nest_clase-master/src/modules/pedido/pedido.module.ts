import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Cliente } from '../cliente/entities/cliente.entity';
import { PedidoController } from './pedido.controller';
import { PedidoService } from './pedido.service';
import { Pedido } from './entities/pedido.entity';
import { Producto } from '../producto/entities/producto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Pedido, Cliente, Producto])],
  controllers: [PedidoController],
  providers: [PedidoService, JwtAuthGuard],
})
export class PedidoModule {}
