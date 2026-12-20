import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { TableLazyLoadEvent } from 'primeng/table';
import { environment } from '../../../../../environments/environment';
import { ApiService } from '../../../../api.service';
import { authErrorMessage } from '../../../../auth/auth-error';
import { CartItem, ClienteRecord, PaginatedProducts, ProductRecord } from '../../../../models';
import { ProductService } from '../../../inventario/services/product.service';
import { PedidoService } from '../../service/pedido.service';
import { ClienteService } from '../../service/cliente.service';

@Component({
  selector: 'app-nuevo-pedido',
  standalone: false,
  templateUrl: './nuevo-pedido.html',
  styleUrl: './nuevo-pedido.css',
})
export class NuevoPedido implements OnInit {
  private readonly api = inject(ApiService);
  private readonly productService = inject(ProductService);
  private readonly pedidoService = inject(PedidoService);
  private readonly clienteService = inject(ClienteService);
  private readonly fb = inject(FormBuilder);

  readonly products = signal<ProductRecord[]>([]);
  readonly clientes = signal<ClienteRecord[]>([]);
  readonly carrito = signal<CartItem[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly page = signal(1);
  readonly rows = signal(10);
  readonly totalRecords = signal(0);
  readonly buscador = signal('');
  readonly buscadorCliente = signal('');
  readonly visibleNuevoCliente = signal(false);
  readonly clienteSeleccionado = signal<ClienteRecord | null>(null);
  readonly pedidoForm = this.fb.nonNullable.group({
    clienteId: [0, [Validators.required, Validators.min(1)]],
  });
  readonly clienteForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    dni: ['', [Validators.maxLength(30)]],
    telefono: ['', [Validators.maxLength(30)]],
  });

  readonly cols = [
    { field: 'id', header: 'Id' },
    { field: 'nombre', header: 'Nombre' },
    { field: 'imagen', header: 'Imagen' },
    { field: 'precio', header: 'Precio' },
    { field: 'categoria', header: 'Categoría' },
    { field: 'stock', header: 'Stock' },
  ];

  ngOnInit() {
    this.loadProductos();
    this.loadClientes();
  }

  imagenUrl(imagen: string | null) {
    if (!imagen) return '';
    return imagen.startsWith('/uploads') ? `${environment.apiBaseUrl}${imagen}` : imagen;
  }

  private loadClientes() {
    this.api.getClientes().subscribe({
      next: (clientes) => {
        this.clientes.set(clientes);
        if (clientes.length > 0) {
          this.pedidoForm.patchValue({ clienteId: clientes[0].id });
        }
      },
      error: (error: unknown) => this.error.set(authErrorMessage(error)),
    });
  }

  private loadProductos() {
    this.loading.set(true);
    this.error.set('');
    this.productService
      .funistar2({
        page: this.page(),
        limit: this.rows(),
        q: this.buscador() || undefined,
      })
      .subscribe({
        next: (response: PaginatedProducts) => {
          this.products.set(response.data);
          this.totalRecords.set(response.total);
          this.loading.set(false);
        },
        error: (error: unknown) => {
          this.error.set(authErrorMessage(error));
          this.loading.set(false);
        },
      });
  }

  loadProductosLazy(event: TableLazyLoadEvent) {
    const limit = event.rows ?? 10;
    this.rows.set(limit);
    this.page.set(Math.floor((event.first ?? 0) / limit) + 1);
    this.loadProductos();
  }

  buscar(event: KeyboardEvent) {
    if (event.key !== 'Enter') return;
    this.buscador.set((event.target as HTMLInputElement).value.trim());
    this.page.set(1);
    this.loadProductos();
  }

  buscarCliente(event: KeyboardEvent) {
    if (event.key !== 'Enter') return;
    const q = (event.target as HTMLInputElement).value.trim();
    this.buscadorCliente.set(q);
    if (!q) {
      this.loadClientes();
      return;
    }
    this.api.buscarClientes(q).subscribe({
      next: (clientes) => this.clientes.set(clientes),
      error: (error: unknown) => this.error.set(authErrorMessage(error)),
    });
  }

  nuevoClienteDialog() {
    this.clienteForm.reset({ nombre: '', dni: '', telefono: '' });
    this.visibleNuevoCliente.set(true);
  }

  guardarCliente() {
    if (this.clienteForm.invalid) {
      this.clienteForm.markAllAsTouched();
      return;
    }
    const value = this.clienteForm.getRawValue();
    this.api
      .createCliente({
        nombre: value.nombre.trim(),
        dni: value.dni.trim() || null,
        telefono: value.telefono.trim() || null,
      })
      .subscribe({
        next: (cliente) => {
          this.clientes.update((clientes) => [...clientes, cliente]);
          this.seleccionarCliente(cliente);
          this.visibleNuevoCliente.set(false);
          this.success.set('Cliente creado correctamente.');
        },
        error: (error: unknown) => this.error.set(authErrorMessage(error)),
      });
  }

  seleccionarCliente(cliente: ClienteRecord) {
    this.clienteSeleccionado.set(cliente);
    this.pedidoForm.patchValue({ clienteId: cliente.id });
  }

  addCarrito(producto: ProductRecord) {
    const index = this.carrito().findIndex(
      (item) => item.producto.id === producto.id,
    );
    if (index >= 0) {
      const next = [...this.carrito()];
      if (next[index].cantidad >= producto.stock) {
        this.error.set(`Stock máximo alcanzado: ${producto.stock}.`);
        return;
      }
      next[index] = { ...next[index], cantidad: next[index].cantidad + 1 };
      this.carrito.set(next);
    } else {
      if (producto.stock < 1) {
        this.error.set('Este producto no tiene stock disponible.');
        return;
      }
      this.carrito.set([...this.carrito(), { producto, cantidad: 1 }]);
    }
  }

  quitarCarrito(producto: ProductRecord) {
    const index = this.carrito().findIndex(
      (item) => item.producto.id === producto.id,
    );
    if (index < 0) return;

    const next = [...this.carrito()];
    if (next[index].cantidad > 1) {
      next[index] = { ...next[index], cantidad: next[index].cantidad - 1 };
      this.carrito.set(next);
    } else {
      this.carrito.set(
        this.carrito().filter((item) => item.producto.id !== producto.id),
      );
    }
  }

  readonly totalCarrito = () =>
    this.carrito().reduce(
      (total, item) => total + item.producto.precio * item.cantidad,
      0,
    );

  crearPedido() {
    if (this.pedidoForm.invalid) {
      this.pedidoForm.markAllAsTouched();
      return;
    }
    if (this.carrito().length === 0) {
      this.error.set('Agrega al menos un producto al pedido.');
      return;
    }

    const productoIds = this.carrito().flatMap((item) =>
      Array(item.cantidad).fill(item.producto.id),
    );
    this.saving.set(true);
    this.error.set('');
    this.success.set('');
    this.pedidoService
      .funGuardar({
        clienteId: this.pedidoForm.getRawValue().clienteId,
        productoIds,
        estado: 'pendiente',
      })
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.carrito.set([]);
          this.success.set('Pedido creado correctamente.');
        },
        error: (error: unknown) => {
          this.error.set(authErrorMessage(error));
          this.saving.set(false);
        },
      });
  }
}
