import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { CartResponse, CartItemRequest } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly API = 'http://localhost:8081/api/cart';

  private cartCountSubject = new BehaviorSubject<number>(0);
  cartCount$ = this.cartCountSubject.asObservable();

  get cartCount(): number { return this.cartCountSubject.getValue(); }

  constructor(private http: HttpClient) {}

  getCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.API).pipe(
      tap(res => this.cartCountSubject.next(res.items))
    );
  }

  addItem(req: CartItemRequest): Observable<CartResponse> {
    return this.http.post<CartResponse>(`${this.API}/items`, req).pipe(
      tap(res => this.cartCountSubject.next(res.items))
    );
  }

  updateItem(itemId: number, quantite: number): Observable<CartResponse> {
    return this.http.put<CartResponse>(
      `${this.API}/items/${itemId}`, null,
      { params: { quantite: quantite.toString() } }
    ).pipe(tap(res => this.cartCountSubject.next(res.items)));
  }

  removeItem(itemId: number): Observable<CartResponse> {
    return this.http.delete<CartResponse>(
      `${this.API}/items/${itemId}`
    ).pipe(tap(res => this.cartCountSubject.next(res.items)));
  }

  applyCoupon(code: string): Observable<CartResponse> {
    return this.http.post<CartResponse>(`${this.API}/coupon`, { code });
  }

  removeCoupon(): Observable<CartResponse> {
    return this.http.delete<CartResponse>(`${this.API}/coupon`);
  }
}