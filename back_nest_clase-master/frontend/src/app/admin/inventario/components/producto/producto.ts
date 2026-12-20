import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Table, TableLazyLoadEvent } from 'primeng/table';
import { FileUploadHandlerEvent } from 'primeng/fileupload';
import { environment } from '../../../../../environments/environment';
import { ApiService } from '../../../../api.service';
import { authErrorMessage } from '../../../../auth/auth-error';
import { CategoryRecord, ProductRecord } from '../../../../models';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-producto',
  standalone: false,
  templateUrl: './producto.html',
  styleUrl: './producto.css',
})
export class Producto implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly productService = inject(ProductService);
  readonly products = signal<ProductRecord[]>([]);
  readonly categories = signal<CategoryRecord[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly exportColumns = [
    { field: 'id', header: 'Id' },
    { field: 'nombre', header: 'Nombre' },
    { field: 'imagen', header: 'Imagen' },
    { field: 'precio', header: 'Precio' },
    { field: 'categoria', header: 'Categoría' },
    { field: 'stock', header: 'Stock' },
  ];
  readonly showForm = signal(false);
  readonly showImageForm = signal(false);
  readonly imageProductId = signal<number | null>(null);
  readonly imageProductName = signal('');
  readonly editingId = signal<number | null>(null);
  selectedCategory: number | null = null;
  readonly categoryFilters: { name: string; code: number | null }[] = [
    { name: 'Todas', code: null },
  ];
  readonly page = signal(1);
  readonly total = signal(0);
  readonly lastPage = signal(1);
  readonly buscador = signal('');
  readonly rows = signal(10);
  readonly productForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(250)]],
    imagen: [''],
    precio: [0, [Validators.required, Validators.min(0)]],
    categoriaId: [0, [Validators.required, Validators.min(1)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  imagenUrl(imagen: string | null) {
    if (!imagen) return '';
    return imagen.startsWith('/uploads') ? `${environment.apiBaseUrl}${imagen}` : imagen;
  }

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
  }

  private loadCategories() {
    this.api.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.categoryFilters.splice(
          1,
          this.categoryFilters.length - 1,
          ...categories.map((category) => ({
            name: category.nombre,
            code: category.id,
          })),
        );
      },
      error: (error: unknown) => this.error.set(authErrorMessage(error)),
    });
  }

  private loadProducts() {
    this.loading.set(true);
    this.error.set('');
    this.productService
      .funistar2({
        page: this.page(),
        categoryId: this.selectedCategory ?? undefined,
        q: this.buscador() || undefined,
        limit: this.rows(),
      })
      .subscribe({
      next: (response) => {
        this.products.set(response.data);
        this.total.set(response.total);
        this.lastPage.set(response.last_page);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(authErrorMessage(error));
        this.loading.set(false);
      },
      });
  }

  filterByCategory(categoryId: number | null) {
    this.selectedCategory = categoryId;
    this.page.set(1);
    this.loadProducts();
  }

  loadProductsLazy(event: TableLazyLoadEvent) {
    const limit = event.rows ?? 10;
    const page = Math.floor((event.first ?? 0) / limit) + 1;
    this.rows.set(limit);
    this.page.set(page);
    this.loadProducts();
  }

  buscar(event: KeyboardEvent) {
    if (event.key !== 'Enter') return;
    const input = event.target as HTMLInputElement;
    this.buscador.set(input.value.trim());
    this.page.set(1);
    this.loadProducts();
  }

  subirImagen(event: FileUploadHandlerEvent) {
    const file = event.files[0];
    const productId = this.imageProductId();
    if (!file || productId === null) return;

    const formData = new FormData();
    formData.append('imagen', file);
    this.productService.actualizarImagen(productId, formData).subscribe({
      next: () => {
        this.showImageForm.set(false);
        this.imageProductId.set(null);
        this.imageProductName.set('');
        this.loadProducts();
      },
      error: (error: unknown) => this.error.set(authErrorMessage(error)),
    });
  }

  openImageUpload(product: ProductRecord) {
    this.error.set('');
    this.imageProductId.set(product.id);
    this.imageProductName.set(product.nombre);
    this.showImageForm.set(true);
  }

  openNew() {
    this.editingId.set(null);
    this.error.set('');
    this.productForm.reset({
      nombre: '',
      imagen: '',
      precio: 0,
      categoriaId: this.categories()[0]?.id ?? 0,
      stock: 0,
    });
    this.showForm.set(true);
  }

  editProduct(product: ProductRecord) {
    this.editingId.set(product.id);
    this.error.set('');
    this.productForm.reset({
      nombre: product.nombre,
      imagen: product.imagen ?? '',
      precio: product.precio,
      categoriaId: product.categoriaId ?? product.categoria.id,
      stock: product.stock,
    });
    this.showForm.set(true);
  }

  saveProduct() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    const id = this.editingId();
    const formValue = this.productForm.getRawValue();
    const product = {
      ...formValue,
      imagen: formValue.imagen.trim() || null,
      categoriaId: Number(formValue.categoriaId),
    };
    const request =
      id === null ? this.api.createProduct(product) : this.api.updateProduct(id, product);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.loadProducts();
      },
      error: (error: unknown) => {
        this.error.set(authErrorMessage(error));
        this.saving.set(false);
      },
    });
  }

  deleteProduct(product: ProductRecord) {
    if (!window.confirm(`¿Eliminar el producto "${product.nombre}"?`)) {
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.api.deleteProduct(product.id).subscribe({
      next: () => {
        this.saving.set(false);
        this.loadProducts();
      },
      error: (error: unknown) => {
        this.error.set(authErrorMessage(error));
        this.saving.set(false);
      },
    });
  }

  closeForm() {
    this.showForm.set(false);
    this.editingId.set(null);
    this.productForm.reset({
      nombre: '',
      imagen: '',
      precio: 0,
      categoriaId: this.categories()[0]?.id ?? 0,
      stock: 0,
    });
  }

  exportCSV(table: Table) {
    table.exportCSV();
  }
}
