import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Order, OrderStatus } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly API = 'http://localhost:8081/api/orders';

  constructor(private http: HttpClient) {}

  // Admin/Seller : toutes les commandes
  getAll(): Observable<Order[]> {
    return this.http.get<Order[]>(this.API);
  }

  // Customer : ses commandes
  getMyOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.API}/my`);
  }

  getById(id: number): Observable<Order> {
    return this.http.get<Order>(`${this.API}/${id}`);
  }

  create(req: { addressId: number }): Observable<Order> {
    return this.http.post<Order>(this.API, req);
  }

  // ✅ Envoie { statut: "SHIPPED" } en JSON
  updateStatus(id: number, status: OrderStatus): Observable<Order> {
    return this.http.put<Order>(
      `${this.API}/${id}/status`,
      { statut: status },
      { headers: { 'Content-Type': 'application/json' } }
    );
  }

  cancel(id: number): Observable<Order> {
    return this.http.put<Order>(`${this.API}/${id}/cancel`, {});
  }
}