import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // CHANGE CETTE LIGNE : utilise 'sf_access_token' au lieu de 'token'
  const token = localStorage.getItem('sf_access_token'); 

  if (token) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }
  return next(req);
};