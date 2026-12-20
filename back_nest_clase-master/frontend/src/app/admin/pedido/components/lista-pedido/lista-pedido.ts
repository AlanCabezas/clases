import { Component, inject, OnInit, signal } from '@angular/core';
import { ApiService } from '../../../../api.service';
import { authErrorMessage } from '../../../../auth/auth-error';
import { PedidoRecord } from '../../../../models';

@Component({
  selector: 'app-lista-pedido',
  standalone: false,
  templateUrl: './lista-pedido.html',
  styleUrl: './lista-pedido.css',
})
export class ListaPedido implements OnInit {
  private readonly api = inject(ApiService);
  readonly pedidos = signal<PedidoRecord[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly mostrarPedido = signal(false);
  readonly detallePedido = signal<PedidoRecord | null>(null);

  ngOnInit() {
    this.loadPedidos();
  }

  loadPedidos() {
    this.loading.set(true);
    this.error.set('');
    this.api.getPedidos().subscribe({
      next: (pedidos) => {
        this.pedidos.set(pedidos);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(authErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  deletePedido(pedido: PedidoRecord) {
    if (!window.confirm(`¿Eliminar el pedido ${pedido.id}?`)) return;
    this.api.deletePedido(pedido.id).subscribe({
      next: () => this.loadPedidos(),
      error: (error: unknown) => this.error.set(authErrorMessage(error)),
    });
  }

  showDialogPedido(pedido: PedidoRecord) {
    this.detallePedido.set(pedido);
    this.mostrarPedido.set(true);
  }

  closeDialogPedido() {
    this.mostrarPedido.set(false);
    this.detallePedido.set(null);
  }

  detallesPedido(pedido: PedidoRecord) {
    if (pedido.detalles?.length) return pedido.detalles;
    const quantities = new Map<number, number>();
    for (const producto of pedido.productos ?? []) {
      quantities.set(producto.id, (quantities.get(producto.id) ?? 0) + 1);
    }
    return [...quantities].map(([id, cantidad]) => {
      const producto = pedido.productos.find((item) => item.id === id);
      return {
        id,
        nombre: producto?.nombre ?? `Producto ${id}`,
        cantidad,
        precio: producto?.precio ?? 0,
      };
    });
  }
}
