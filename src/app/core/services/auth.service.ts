import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly API         = 'http://localhost:8081/api/auth';
  private readonly TOKEN_KEY   = 'sf_access_token';
  private readonly REFRESH_KEY = 'sf_refresh_token';
  private readonly USER_KEY    = 'sf_user';

  // Changer private en public pour permettre la mise à jour depuis profile
  public userSubject = new BehaviorSubject<AuthResponse | null>(
    this.getStoredUser()
  );
  currentUser$ = this.userSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {}

  // Getter synchrone pour les guards
  get currentUser(): AuthResponse | null {
    return this.userSubject.getValue();
  }

  login(req: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/login`, req).pipe(
      tap(res => this.storeAuth(res))
    );
  }

  register(req: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/register`, req).pipe(
      tap(res => this.storeAuth(res))
    );
  }

  refreshToken(): Observable<AuthResponse> {
    const refreshToken = localStorage.getItem(this.REFRESH_KEY);
    return this.http.post<AuthResponse>(
      `${this.API}/refresh`, { refreshToken }
    ).pipe(tap(res => this.storeAuth(res)));
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.userSubject.next(null);
    this.router.navigate(['/login']);
  }

  getAccessToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  isLoggedIn(): boolean { return !!this.getAccessToken(); }

  getRole(): string | null { return this.currentUser?.role ?? null; }

  isAdmin():    boolean { return this.getRole() === 'ADMIN'; }
  isSeller():   boolean { return this.getRole() === 'SELLER'; }
  isCustomer(): boolean { return this.getRole() === 'CUSTOMER'; }

  private storeAuth(res: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY,   res.accessToken);
    localStorage.setItem(this.REFRESH_KEY, res.refreshToken);
    localStorage.setItem(this.USER_KEY,    JSON.stringify(res));
    this.userSubject.next(res);
  }

  private getStoredUser(): AuthResponse | null {
    const stored = localStorage.getItem(this.USER_KEY);
    return stored ? JSON.parse(stored) : null;
  }
}