import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { API_BASE_URL } from './api.config';
import {
  CategoryPayload,
  CategoryRecord,
  ProductPayload,
  ProductRecord,
  RoleRecord,
  UserPayload,
  UserRecord,
  ClienteRecord,
  CreatePedidoPayload,
  CreateClientePayload,
  PedidoRecord,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private readonly http: HttpClient) {}

  getUsers() {
    return this.http.get<UserRecord[]>(`${API_BASE_URL}/users`);
  }

  getUser(id: number) {
    return this.http.get<UserRecord>(`${API_BASE_URL}/users/${id}`);
  }

  createUser(user: UserPayload) {
    return this.http.post<UserRecord>(`${API_BASE_URL}/users`, user);
  }

  updateUser(id: number, user: Partial<UserPayload>) {
    return this.http.patch<UserRecord>(`${API_BASE_URL}/users/${id}`, user);
  }

  deleteUser(id: number) {
    return this.http.delete<{ id: number; deleted: boolean }>(`${API_BASE_URL}/users/${id}`);
  }

  getRoles() {
    return this.http.get<RoleRecord[]>(`${API_BASE_URL}/role`);
  }

  getCategories() {
    return this.http.get<CategoryRecord[]>(`${API_BASE_URL}/categoria`);
  }

  createCategory(category: CategoryPayload) {
    return this.http.post<CategoryRecord>(`${API_BASE_URL}/categoria`, category);
  }

  updateCategory(id: number, category: CategoryPayload) {
    return this.http.patch<CategoryRecord>(`${API_BASE_URL}/categoria/${id}`, category);
  }

  deleteCategory(id: number) {
    return this.http.delete<{ id: number; deleted: boolean }>(`${API_BASE_URL}/categoria/${id}`);
  }

  getProducts() {
    return this.http.get<ProductRecord[]>(`${API_BASE_URL}/producto`);
  }

  createProduct(product: ProductPayload) {
    return this.http.post<ProductRecord>(`${API_BASE_URL}/producto`, product);
  }

  updateProduct(id: number, product: ProductPayload) {
    return this.http.patch<ProductRecord>(`${API_BASE_URL}/producto/${id}`, product);
  }

  deleteProduct(id: number) {
    return this.http.delete<{ id: number; deleted: boolean }>(`${API_BASE_URL}/producto/${id}`);
  }

  getClientes() {
    return this.http.get<ClienteRecord[]>(`${API_BASE_URL}/cliente`);
  }

  buscarClientes(q: string) {
    return this.http.get<ClienteRecord[]>(`${API_BASE_URL}/cliente?q=${encodeURIComponent(q)}`);
  }

  createCliente(cliente: CreateClientePayload) {
    return this.http.post<ClienteRecord>(`${API_BASE_URL}/cliente`, cliente);
  }

  getPedidos() {
    return this.http.get<PedidoRecord[]>(`${API_BASE_URL}/pedido`);
  }

  deletePedido(id: number) {
    return this.http.delete<{ id: number; deleted: boolean }>(
      `${API_BASE_URL}/pedido/${id}`,
    );
  }

  createPedido(pedido: CreatePedidoPayload) {
    return this.http.post<PedidoRecord>(`${API_BASE_URL}/pedido`, pedido);
  }
}
