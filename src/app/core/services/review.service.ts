import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Review, ReviewRequest } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly API = 'http://localhost:8081/api/reviews';

  constructor(private http: HttpClient) {}

  create(req: ReviewRequest): Observable<Review> {
    return this.http.post<Review>(this.API, req);
  }

  getByProduct(productId: number): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.API}/product/${productId}`);
  }

  getPending(): Observable<Review[]> {
    return this.http.get<Review[]>(`${this.API}/pending`);
  }

  getAll(): Observable<Review[]> {
    return this.http.get<Review[]>(this.API);
  }

  approve(id: number): Observable<Review> {
    return this.http.put<Review>(`${this.API}/${id}/approve`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API}/${id}`);
  }
}