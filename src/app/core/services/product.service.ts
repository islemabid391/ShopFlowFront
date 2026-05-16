import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product, ProductPage } from '../models/product.model';

export interface ProductRequest {
  nom:         string;
  description: string;
  prix:        number;
  prixPromo?:  number | null;
  stock:       number;
  imageUrl?:   string | null;
  categoryIds: number[];
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly API = 'http://localhost:8081/api/products';

  constructor(private http: HttpClient) {}

  getAll(filters: {
    page?:       number;
    size?:       number;
    categoryId?: number;
    sellerId?:   number;
    minPrix?:    number;
    maxPrix?:    number;
    promoOnly?:  boolean;
    sortBy?:     string;
  } = {}): Observable<ProductPage> {
    let params = new HttpParams()
      .set('page', filters.page ?? 0)
      .set('size', filters.size ?? 12);

    if (filters.categoryId)
      params = params.set('categoryId', filters.categoryId);
    if (filters.sellerId)
      params = params.set('sellerId', filters.sellerId);
    if (filters.minPrix)
      params = params.set('minPrix', filters.minPrix);
    if (filters.maxPrix)
      params = params.set('maxPrix', filters.maxPrix);
    if (filters.promoOnly)
      params = params.set('promoOnly', 'true');
    if (filters.sortBy)
      params = params.set('sortBy', filters.sortBy);

    return this.http.get<ProductPage>(this.API, { params });
  }

  search(q: string, page = 0, size = 12): Observable<ProductPage> {
    const params = new HttpParams()
      .set('q', q).set('page', page).set('size', size);
    return this.http.get<ProductPage>(
      `${this.API}/search`, { params });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.API}/${id}`);
  }

  getTopSelling(limit = 8): Observable<Product[]> {
    const params = new HttpParams().set('limit', limit);
    return this.http.get<Product[]>(
      `${this.API}/top-selling`, { params });
  }

  // ✅ create et update envoient le token automatiquement via intercepteur
  create(req: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.API, req);
  }

  update(id: number, req: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.API}/${id}`, req);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
}