import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, switchMap } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private apiUrl = 'http://localhost:8080/api/transactions';

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  getAllTransactions(): Observable<any[]> {
    return this.http.get<any[]>(
      this.apiUrl,
      { withCredentials: true }
    );
  }

  createTransaction(data: any): Observable<any> {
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

  updateTransaction(id: number, data: any): Observable<any> {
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

  deleteTransaction(id: number): Observable<any> {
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
