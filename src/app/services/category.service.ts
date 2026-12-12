import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private apiUrl = 'http://localhost:8080/api/categories';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAllCategories(): Observable<any[]> {
    return this.http.get<any[]>(
      this.apiUrl,
      { withCredentials: true }
    );
  }

  createCategory(data: any): Observable<any> {
    return this.authService.getCsrfToken().pipe(
      switchMap(token =>
        this.http.post(
          this.apiUrl,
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

  updateCategory(id: number, data: any): Observable<any> {
    return this.authService.getCsrfToken().pipe(
      switchMap(token =>
        this.http.put(
          `${this.apiUrl}/${id}`,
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

  deleteCategory(id: number): Observable<any> {
    return this.authService.getCsrfToken().pipe(
      switchMap(token =>
        this.http.delete(
          `${this.apiUrl}/${id}`,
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
