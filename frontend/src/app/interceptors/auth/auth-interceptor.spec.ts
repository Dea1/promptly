
import { HttpRequest } from '@angular/common/http';
import { of } from 'rxjs';
import { authInterceptor } from './auth-interceptor';

describe('authInterceptor', () => {
  it('should clone request with withCredentials true', () => {
    const request = new HttpRequest('GET', '/api/test');
    let handledRequest: HttpRequest<unknown> | null = null;

    const next = (req: HttpRequest<unknown>) => {
      handledRequest = req;
      return of(null);
    };

    authInterceptor(request, next).subscribe();

    expect(handledRequest).toBeTruthy();
    expect(handledRequest?.withCredentials).toBe(true);
    expect(request.withCredentials).toBe(false);
  });
});
