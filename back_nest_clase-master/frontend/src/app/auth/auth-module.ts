import { NgModule } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { AuthRoutingModule } from './auth-routing-module';
import { Login } from './components/login/login';
import { Register } from './components/register/register';
import { PrimengModule } from '../primeng/primeng.module';
import { PasswordManagement } from './components/password-management/password-management';

@NgModule({
  declarations: [Login, Register, PasswordManagement],
  imports: [CommonModule, ReactiveFormsModule, AuthRoutingModule, JsonPipe, PrimengModule],
})
export class AuthModule {}
