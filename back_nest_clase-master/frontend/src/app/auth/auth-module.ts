import { NgModule } from '@angular/core';
import { CommonModule, JsonPipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';

import { AuthRoutingModule } from './auth-routing-module';
import { Login } from './components/login/login';
import { Register } from './components/register/register';

@NgModule({
  declarations: [Login, Register],
  imports: [CommonModule, ReactiveFormsModule, AuthRoutingModule, JsonPipe],
})
export class AuthModule {}
