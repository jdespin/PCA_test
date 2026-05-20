import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HttpService {

  private readonly apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Construye los headers para la petición.
   * Si existe un token en localStorage, lo incluye como Bearer.
   * Si no existe, envía la petición sin Authorization (rutas públicas).
   */
  private buildHeaders(includeContentType = true): HttpHeaders {
    const tokenData = localStorage.getItem('token');
    let headers: Record<string, string> = {};

    if (includeContentType) {
      headers['Content-Type'] = 'application/json';
    }

    if (tokenData) {
      try {
        const parsed = JSON.parse(tokenData);
        if (parsed?.token) {
          headers['Authorization'] = `Bearer ${parsed.token}`;
        }
      } catch {
        // Token inválido en localStorage, continuar sin Authorization
      }
    }

    return new HttpHeaders(headers);
  }

  // ─── Métodos Genéricos ──────────────────────────────────────

  get<T>(endpoint: string): Observable<T> {
    return this.http.get<T>(
      `${this.apiUrl}${endpoint}`,
      { headers: this.buildHeaders() }
    );
  }

  post<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.post<T>(
      `${this.apiUrl}${endpoint}`,
      body,
      { headers: this.buildHeaders() }
    );
  }

  put<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.put<T>(
      `${this.apiUrl}${endpoint}`,
      body,
      { headers: this.buildHeaders() }
    );
  }

  patch<T>(endpoint: string, body: unknown): Observable<T> {
    return this.http.patch<T>(
      `${this.apiUrl}${endpoint}`,
      body,
      { headers: this.buildHeaders() }
    );
  }

  delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(
      `${this.apiUrl}${endpoint}`,
      { headers: this.buildHeaders() }
    );
  }

  getBlob(endpoint: string): Observable<Blob> {
    return this.http.get(
      `${this.apiUrl}${endpoint}`,
      { headers: this.buildHeaders(false), responseType: 'blob' }
    );
  }

  // ─── Métodos para archivos (FormData) ───────────────────────

  postFile<T>(endpoint: string, formData: FormData): Observable<T> {
    return this.http.post<T>(
      `${this.apiUrl}${endpoint}`,
      formData,
      { headers: this.buildHeaders(false) } // Sin Content-Type, el browser lo setea automáticamente con boundary
    );
  }

  putFile<T>(endpoint: string, formData: FormData): Observable<T> {
    return this.http.put<T>(
      `${this.apiUrl}${endpoint}`,
      formData,
      { headers: this.buildHeaders(false) }
    );
  }
}
