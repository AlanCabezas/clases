import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { Layout } from './layout/layout';
import { Perfil } from './components/perfil/perfil';
import { Producto } from './inventario/components/producto/producto';
import { Categoria } from './inventario/components/categoria/categoria';
import { Cliente } from './components/cliente/cliente';
import { ListaPedido } from './pedido/components/lista-pedido/lista-pedido';
import { NuevoPedido } from './pedido/components/nuevo-pedido/nuevo-pedido';

const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', redirectTo: 'categoria', pathMatch: 'full' },
      { path: 'perfil', component: Perfil },
      { path: 'producto', component: Producto },
      { path: 'categoria', component: Categoria },
      { path: 'lista-pedidos', component: ListaPedido },
      { path: 'nuevo-pedido', component: NuevoPedido },
      { path: 'clientes', component: Cliente },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
