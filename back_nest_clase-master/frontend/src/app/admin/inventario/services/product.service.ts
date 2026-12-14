import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { PaginatedProducts } from '../../../models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly baseUrl = `${environment.apiBaseUrl}/producto/back`;

  constructor(private readonly http: HttpClient) {}

  funistar2(params: {
    page?: number;
    q?: string;
    sort?: 'asc' | 'desc';
    categoryId?: number;
  }) {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.q) query.set('q', params.q);
    if (params.sort) query.set('sort', params.sort);
    if (params.categoryId) query.set('categoryId', String(params.categoryId));

    const suffix = query.toString();
    return this.http.get<PaginatedProducts>(
      `${this.baseUrl}${suffix ? `?${suffix}` : ''}`,
    );
  }

  funistar() {
    return this.funistar2({});
  }
}
