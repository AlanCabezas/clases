import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../../api.service';
import { AuthService } from '../../../auth.service';
import { authErrorMessage } from '../../../auth/auth-error';
import { RoleRecord } from '../../../models';

@Component({
  selector: 'app-perfil',
  standalone: false,
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  readonly roles = signal<RoleRecord[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  private userId: number | null = null;

  readonly profileForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    roleId: [0],
  });

  ngOnInit() {
    const user = this.auth.user();
    if (!user) {
      this.error.set('No se encontró la sesión del usuario. Inicia sesión nuevamente.');
      return;
    }

    this.userId = user.id;
    this.loading.set(true);
    this.error.set('');

    this.api.getRoles().subscribe({
      next: (roles) => this.roles.set(roles),
      error: (error: unknown) => this.error.set(authErrorMessage(error)),
    });

    this.api.getUser(user.id).subscribe({
      next: (profile) => {
        this.profileForm.reset({
          name: profile.name ?? '',
          email: profile.email ?? '',
          roleId: profile.roleId ?? 0,
        });
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.error.set(authErrorMessage(error));
        this.loading.set(false);
      },
    });
  }

  saveProfile() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    if (this.userId === null) {
      this.error.set('No se encontró el usuario que inició sesión.');
      return;
    }

    const { name, email, roleId } = this.profileForm.getRawValue();
    this.saving.set(true);
    this.error.set('');
    this.success.set('');

    this.api.updateUser(this.userId, { name, email, roleId: roleId || null }).subscribe({
      next: (user) => {
        const currentUser = this.auth.user();
        if (currentUser) {
          this.auth.updateUser({
            ...currentUser,
            name: user.name,
            email: user.email,
            roleId: user.roleId,
          });
        }
        this.saving.set(false);
        this.success.set('Los cambios del perfil se guardaron correctamente.');
      },
      error: (error: unknown) => {
        this.saving.set(false);
        this.error.set(authErrorMessage(error));
      },
    });
  }
}
