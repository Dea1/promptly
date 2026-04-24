import { inject, Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { CurrentUser } from '../models/current-user.model';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  httpClient = inject(HttpClient);
  apiUrl = environment.apiUrl + 'auth';

  currentUser = signal<CurrentUser | undefined>(undefined);

  login(username: string, password: string):Observable<CurrentUser> {
    return this.httpClient
        .post<CurrentUser>(`${this.apiUrl}/login`, { username, password })
        .pipe(tap(user => this.currentUser.set(user)));
  }

  register(username: string, password: string): Observable<CurrentUser> {
    return this.httpClient
        .post<CurrentUser>(`${this.apiUrl}/register`, { username, password })
        .pipe(tap(user => this.currentUser.set(user)));
  }
  
}
