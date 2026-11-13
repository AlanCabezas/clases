import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../../api.service';
import { authErrorMessage } from '../../../../auth/auth-error';
import { CategoryRecord } from '../../../../models';

@Component({
  selector: 'app-categoria',
  standalone: false,
  templateUrl: './categoria.html',
  styleUrl: './categoria.css',
})
export class Categoria implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);

  readonly categories = signal<CategoryRecord[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly showCreateForm = signal(false);
  readonly error = signal('');
  readonly categoryForm = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    detalle_string: ['', [Validators.required, Validators.maxLength(500)]],
  });

  ngOnInit() {
    this.loadCategories();
  }

  private loadCategories() {
    this.loading.set(true);
    this.error.set('');

    this.api.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(authErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  createCategory() {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.error.set('');
    this.api.createCategory(this.categoryForm.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.showCreateForm.set(false);
        this.categoryForm.reset({ nombre: '', detalle_string: '' });
        this.loadCategories();
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(authErrorMessage(error));
      },
    });
  }

  setDialogVisible(visible: boolean) {
    this.showCreateForm.set(visible);
    if (!visible && !this.saving()) {
      this.categoryForm.reset({ nombre: '', detalle_string: '' });
    }
  }
}
