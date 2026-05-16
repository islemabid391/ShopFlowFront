// jwt.interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpInterceptor, HttpRequest, HttpHandler,
  HttpEvent, HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError, switchMap, catchError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Router } from '@angular/router';

// @Injectable()
// export class JwtInterceptor implements HttpInterceptor {
//   constructor(private auth: AuthService, private router: Router) {}

//   intercept(req: HttpRequest<any>,
//             next: HttpHandler): Observable<HttpEvent<any>> {
//     // const token = this.auth.getAccessToken();
//     const token = localStorage.getItem('token');
//     const authReq = token
//       ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
//       : req;

//     return next.handle(authReq).pipe(
//       catchError((err: HttpErrorResponse) => {
//         if (err.status === 401 && !req.url.includes('/auth/')) {
//           return this.auth.refreshToken().pipe(
//             switchMap(res => {
//               const retry = req.clone({
//                 setHeaders: { Authorization: `Bearer ${res.accessToken}` }
//               });
//               return next.handle(retry);
//             }),
//             catchError(() => {
//               this.auth.logout();
//               return throwError(() => err);
//             })
//           );
//         }
//         return throwError(() => err);
//       })
//     );
//   }
// }

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = localStorage.getItem('token');
    if (token) {
      request = request.clone({
        setHeaders: { Authorization: `Bearer ${token}` }
      });
    }
    return next.handle(request);
  }
}