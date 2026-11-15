import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Table } from 'primeng/table';
import { ProductRecord } from '../../../../models';

const SAMPLE_PRODUCT: Omit<ProductRecord, 'id'> = {
  nombre: 'Teclado',
  imagen: 'https://placehold.co/80x60/f1f5f9/475569?text=Teclado',
  precio: 394.96,
  categoria: 'Herramientas',
  stock: 12,
};

@Component({
  selector: 'app-producto',
  standalone: false,
  templateUrl: './producto.html',
  styleUrl: './producto.css',
})
export class Producto {
  private readonly fb = inject(FormBuilder);
  readonly products = signal<ProductRecord[]>(
    Array.from({ length: 16 }, (_, index) => ({ ...SAMPLE_PRODUCT, id: index + 1 })),
  );
  readonly exportColumns = [
    { field: 'id', header: 'Id' },
    { field: 'nombre', header: 'Nombre' },
    { field: 'imagen', header: 'Imagen' },
    { field: 'precio', header: 'Precio' },
    { field: 'categoria', header: 'Categoría' },
    { field: 'stock', header: 'Stock' },
  ];
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly productForm = this.fb.nonNullable.group({
    nombre: [SAMPLE_PRODUCT.nombre, [Validators.required, Validators.maxLength(100)]],
    imagen: [SAMPLE_PRODUCT.imagen, [Validators.required, Validators.maxLength(500)]],
    precio: [SAMPLE_PRODUCT.precio, [Validators.required, Validators.min(0)]],
    categoria: [SAMPLE_PRODUCT.categoria, [Validators.required, Validators.maxLength(100)]],
    stock: [SAMPLE_PRODUCT.stock, [Validators.required, Validators.min(0)]],
  });

  openNew() {
    this.editingId.set(null);
    this.productForm.reset(SAMPLE_PRODUCT);
    this.showForm.set(true);
  }

  editProduct(product: ProductRecord) {
    this.editingId.set(product.id);
    this.productForm.reset(product);
    this.showForm.set(true);
  }

  saveProduct() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    const id = this.editingId();
    const product = this.productForm.getRawValue();
    if (id === null) {
      const nextId = Math.max(0, ...this.products().map((item) => item.id)) + 1;
      this.products.update((items) => [...items, { ...product, id: nextId }]);
    } else {
      this.products.update((items) =>
        items.map((item) => (item.id === id ? { ...product, id } : item)),
      );
    }
    this.closeForm();
  }

  deleteProduct(product: ProductRecord) {
    if (!window.confirm(`¿Eliminar el producto "${product.nombre}"?`)) {
      return;
    }
    this.products.update((items) => items.filter((item) => item.id !== product.id));
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.productForm.reset(SAMPLE_PRODUCT);
  }

  exportCSV(table: Table) {
    table.exportCSV();
  }
}
