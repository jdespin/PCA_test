import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';

export interface LoginAppResponse {
  success?: boolean;
  mensaje?: string;
  idUsuario?: string | number;
  roles?: unknown[];
  nombre?: string;
  apellido?: string;
  correo?: string;
  token?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly LOGIN_BASE_URL = '/rutalogin';

  constructor(private readonly http: HttpService) {}

  loginApp(usuario: string, password: string, appType: string): Observable<LoginAppResponse> {
    return this.http.post<LoginAppResponse>(`${this.LOGIN_BASE_URL}/LoginApp`, { usuario, password, appType });
  }
}
