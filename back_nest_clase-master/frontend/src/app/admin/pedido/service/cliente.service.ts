import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { ClienteRecord, CreateClientePayload } from '../../../models';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly baseUrl = `${environment.apiBaseUrl}/cliente`;

  constructor(private readonly http: HttpClient) {}

  funListar() {
    return this.http.get<ClienteRecord[]>(this.baseUrl);
  }

  funGuardar(cliente: CreateClientePayload) {
    return this.http.post<ClienteRecord>(this.baseUrl, cliente);
  }

  buscarCliente(q: string) {
    return this.http.get<ClienteRecord[]>(
      `${this.baseUrl}?q=${encodeURIComponent(q)}`,
    );
  }
}
