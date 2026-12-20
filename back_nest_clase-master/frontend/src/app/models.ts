export interface UserRecord {
  id: number;
  name: string | null;
  email: string | null;
  age: number;
  roleId: number | null;
}

export interface RoleRecord {
  id: number;
  nombre: string;
}

export interface CategoryRecord {
  id: number;
  nombre: string;
  detalle_string: string;
}

export interface UserPayload {
  name: string;
  email: string;
  age: number;
  password?: string;
  roleId?: number | null;
}

export interface CategoryPayload {
  nombre: string;
  detalle_string: string;
}

export interface ProductRecord {
  id: number;
  nombre: string;
  imagen: string | null;
  precio: number;
  categoria: CategoryRecord;
  categoriaId: number;
  stock: number;
  descripcion: string | null;
  estado: boolean;
}

export interface ProductPayload {
  nombre: string;
  imagen: string | null;
  precio: number;
  categoriaId: number;
  stock: number;
  descripcion?: string | null;
  estado?: boolean;
}

export interface AuthUser {
  id: number;
  name: string | null;
  email: string | null;
  age: number;
  roleId?: number | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface PaginatedProducts {
  data: ProductRecord[];
  total: number;
  page: number;
  last_page: number;
}

export interface ClienteRecord {
  id: number;
  nombre: string;
  dni: string | null;
  email: string | null;
  telefono: string | null;
  direccion: string | null;
}

export interface CreateClientePayload {
  nombre: string;
  dni?: string | null;
  email?: string | null;
  telefono?: string | null;
  direccion?: string | null;
}

export interface PedidoRecord {
  id: number;
  fecha: string;
  estado: string;
  total: number;
  cliente: ClienteRecord;
  clienteId: number;
  productos: ProductRecord[];
  productoIds: number[];
  detalles?: PedidoDetailRecord[];
}

export interface PedidoDetailRecord {
  id: number;
  nombre: string;
  cantidad: number;
  precio: number;
}

export interface CreatePedidoPayload {
  clienteId: number;
  productoIds: number[];
  estado?: string;
}

export interface CartItem {
  producto: ProductRecord;
  cantidad: number;
}
