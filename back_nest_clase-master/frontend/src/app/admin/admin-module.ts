import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AdminRoutingModule } from './admin-routing-module';
import { Perfil } from './components/perfil/perfil';
import { Producto } from './inventario/components/producto/producto';
import { Categoria } from './inventario/components/categoria/categoria';
import { Cliente } from './components/cliente/cliente';
import { ListaPedido } from './pedido/components/lista-pedido/lista-pedido';
import { NuevoPedido } from './pedido/components/nuevo-pedido/nuevo-pedido';
import { Layout } from './layout/layout';
import { PrimengModule } from '../primeng/primeng.module';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    AdminRoutingModule,
    Layout,
    PrimengModule,
  ],
  declarations: [
    Perfil,
    Producto,
    Categoria,
    Cliente,
    ListaPedido,
    NuevoPedido
  ]
})
export class AdminModule { }
