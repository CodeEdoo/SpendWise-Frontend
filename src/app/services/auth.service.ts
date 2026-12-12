import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, switchMap, map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:8080/api/auth';

  constructor(private http: HttpClient) {}

  getCsrfToken(): Observable<string> {
    return this.http.get<any>(
      `${this.apiUrl}/csrf`,
      { withCredentials: true }
    ).pipe(
      map(() => {
        const cookie = document.cookie
          .split('; ')
          .find(row => row.startsWith('XSRF-TOKEN='));

        return cookie
          ? decodeURIComponent(cookie.split('=')[1])
          : '';
      })
    );
  }

  register(data: any): Observable<any> {
    return this.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post(
          `${this.apiUrl}/register`,
          data,
          {
            headers: new HttpHeaders({
              'X-XSRF-TOKEN': token
            }),
            withCredentials: true
          }
        )
      )
    );
  }

  login(data: any): Observable<any> {
    return this.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post(
          `${this.apiUrl}/login`,
          data,
          {
            headers: new HttpHeaders({
              'X-XSRF-TOKEN': token
            }),
            withCredentials: true
          }
        )
      )
    );
  }

  getCurrentUser(): Observable<any> {
    return this.http.get(
      `${this.apiUrl}/me`,
      { withCredentials: true }
    );
  }

  logout(): Observable<any> {
    return this.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post(
          `${this.apiUrl}/logout`,
          {},
          {
            headers: new HttpHeaders({
              'X-XSRF-TOKEN': token
            }),
            withCredentials: true
          }
        )
      )
    );
  }
}
