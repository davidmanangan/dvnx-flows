import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../../auth/services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler,
  ): Observable<HttpEvent<any>> {
    const token = this.authService.getAuthToken();
    console.log('[AuthInterceptor] Token:', token ? 'exists' : 'missing');
    console.log('[AuthInterceptor] Request URL:', request.url);

    if (token) {
      console.log('[AuthInterceptor] Adding Authorization header');
      request = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    } else {
      console.warn('[AuthInterceptor] No token found in AuthService');
    }

    return next.handle(request);
  }
}
