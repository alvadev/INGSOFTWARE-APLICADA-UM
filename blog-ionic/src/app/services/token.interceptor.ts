import { HttpInterceptorFn } from '@angular/common/http';
import { TOKEN_KEY } from './api.service';

/**
 * Interceptor: se ejecuta antes de CADA pedido HTTP.
 * Si tenemos token, agrega el header "Authorization: Bearer <token>",
 * que es lo que pide la API de JHipster para saber quién sos.
 */
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};
