import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { CurrentUser } from '../models/current-user.model';
import { catchError, Observable, of, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly httpClient = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl + 'auth';

  public readonly currentUser = signal<CurrentUser | undefined>(undefined);

  public loadCurrentUser(): Observable<CurrentUser | undefined> {
    return this.httpClient.get<CurrentUser>(`${this.apiUrl}/me`, { withCredentials: true }).pipe(
      tap((user) => this.currentUser.set(user)),
      catchError(() => {
        this.currentUser.set(undefined);
        return of(undefined);
      }),
    );
  }

  public login(username: string, password: string): Observable<CurrentUser> {
    return this.httpClient
      .post<CurrentUser>(`${this.apiUrl}/login`, { username, password }, { withCredentials: true })
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  public register(username: string, password: string): Observable<CurrentUser> {
    return this.httpClient
      .post<CurrentUser>(
        `${this.apiUrl}/register`,
        { username, password },
        { withCredentials: true },
      )
      .pipe(tap((user) => this.currentUser.set(user)));
  }

  public logout(): Observable<void | Object> {
    return this.httpClient
      .post(`${this.apiUrl}/logout`, {}, { withCredentials: true })
      .pipe(tap(() => this.currentUser.set(undefined)));
  }
}
