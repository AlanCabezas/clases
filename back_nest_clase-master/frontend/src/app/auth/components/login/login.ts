import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth.service';
import { authErrorMessage } from '../../auth-error';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly busy = signal(false);
  readonly error = signal('');
  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(72)]],
    rememberMe: [false],
  });

  constructor() {
    const rememberedEmail = localStorage.getItem('back_nest_remembered_email');
    if (rememberedEmail) {
      this.loginForm.patchValue({ email: rememberedEmail, rememberMe: true });
    }
  }

  login() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.busy.set(true);
    this.error.set('');
    const { email, password, rememberMe } = this.loginForm.getRawValue();
    this.auth.login({ email, password }, rememberMe).subscribe({
      next: () => {
        this.busy.set(false);
        void this.router.navigateByUrl('/admin/categoria');
      },
      error: (error: unknown) => {
        this.busy.set(false);
        this.error.set(authErrorMessage(error));
      },
    });
  }
}
