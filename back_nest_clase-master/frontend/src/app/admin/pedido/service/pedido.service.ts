import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { CreatePedidoPayload, PedidoRecord } from '../../../models';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private readonly baseUrl = `${environment.apiBaseUrl}/pedido`;

  constructor(private readonly http: HttpClient) {}

  funListar() {
    return this.http.get<PedidoRecord[]>(this.baseUrl);
  }

  funGuardar(pedido: CreatePedidoPayload) {
    return this.http.post<PedidoRecord>(this.baseUrl, pedido);
  }

  funEliminar(id: number) {
    return this.http.delete<{ id: number; deleted: boolean }>(`${this.baseUrl}/${id}`);
  }
}
