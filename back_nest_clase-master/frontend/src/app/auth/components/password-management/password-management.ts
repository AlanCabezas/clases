import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../auth.service';
import { authErrorMessage } from '../../auth-error';

type PasswordPage = 'forgot-password' | 'reset-password' | 'change-password';

@Component({
  selector: 'app-password-management',
  standalone: false,
  templateUrl: './password-management.html',
  styleUrl: './password-management.css',
})
export class PasswordManagement {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly mode = this.route.snapshot.routeConfig?.path as PasswordPage;
  readonly token = this.route.snapshot.queryParamMap.get('token') ?? '';
  readonly busy = signal(false);
  readonly error = signal('');
  readonly notice = signal('');

  readonly forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });
  readonly resetForm = this.fb.nonNullable.group({
    newPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
    confirmPassword: ['', Validators.required],
  });
  readonly changeForm = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
    confirmPassword: ['', Validators.required],
  });

  constructor() {
    if (this.mode === 'reset-password' && !this.token) {
      this.error.set('El enlace de recuperación no contiene un token válido.');
    }
  }

  requestReset() {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.busy.set(true);
    this.error.set('');
    this.auth.forgotPassword(this.forgotForm.getRawValue().email).subscribe({
      next: ({ message }) => {
        this.busy.set(false);
        this.notice.set(message);
      },
      error: (error: unknown) => this.fail(error),
    });
  }

  resetPassword() {
    if (this.resetForm.invalid || !this.passwordsMatch(this.resetForm.getRawValue())) {
      this.resetForm.markAllAsTouched();
      return;
    }
    if (!this.token) return;

    this.busy.set(true);
    this.error.set('');
    this.auth.resetPassword(this.token, this.resetForm.getRawValue().newPassword).subscribe({
      next: ({ message }) => {
        this.busy.set(false);
        this.notice.set(message);
      },
      error: (error: unknown) => this.fail(error),
    });
  }

  changePassword() {
    const form = this.changeForm.getRawValue();
    if (this.changeForm.invalid || !this.passwordsMatch(form)) {
      this.changeForm.markAllAsTouched();
      return;
    }

    this.busy.set(true);
    this.error.set('');
    this.auth.changePassword(form.currentPassword, form.newPassword).subscribe({
      next: ({ message }) => {
        this.busy.set(false);
        this.notice.set(message);
        this.changeForm.reset();
      },
      error: (error: unknown) => this.fail(error),
    });
  }

  passwordsMatch(form: { newPassword: string; confirmPassword: string }) {
    return form.newPassword === form.confirmPassword;
  }

  private fail(error: unknown) {
    this.busy.set(false);
    this.error.set(authErrorMessage(error));
  }
}
