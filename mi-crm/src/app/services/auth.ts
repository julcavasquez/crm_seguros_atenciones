import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';

export type RolUsuario = 'ADMINISTRADOR' | 'SUPERVISOR' | 'TRABAJADOR';

export interface UsuarioAutenticado {
  id: number;
  usuario: string;
  nombres: string;
  apellidos: string;
  correo: string | null;
  rol: RolUsuario;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  usuario: UsuarioAutenticado;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/auth';
private platformId = inject(PLATFORM_ID);
  private readonly TOKEN_KEY = 'crm_token';
  private readonly USER_KEY = 'crm_usuario';

    // Comprobar si estamos en el navegador
  private get esNavegador(): boolean {
    return isPlatformBrowser(this.platformId);
  }
  

  login(datos: { usuario: string; pin: string }): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, datos).pipe(
      tap((respuesta) => {
        console.log('Respuesta recibida:', respuesta);

        sessionStorage.setItem(this.TOKEN_KEY, respuesta.token);

        sessionStorage.setItem(this.USER_KEY, JSON.stringify(respuesta.usuario));

        console.log('Token guardado:', this.obtenerToken());
        console.log('Usuario guardado:', this.obtenerUsuario());
        console.log('Rol guardado:', this.obtenerRol());
        console.log('Autenticado:', this.estaAutenticado());
      }),
    );
  }

  obtenerToken(): string | null {
    if (!this.esNavegador) return null;
    return sessionStorage.getItem(this.TOKEN_KEY);
  }

  obtenerUsuario(): UsuarioAutenticado | null {
    if (!this.esNavegador) return null;
    const usuario = sessionStorage.getItem(this.USER_KEY);

    return usuario ? JSON.parse(usuario) : null;
  }

  obtenerRol(): RolUsuario | null {
    if (!this.esNavegador) return null;
    return this.obtenerUsuario()?.rol ?? null;
  }

  estaAutenticado(): boolean {

    return !!this.obtenerToken() && !!this.obtenerUsuario();
  }

  cerrarSesion(): void {
       if (!this.esNavegador) return;
    sessionStorage.removeItem(this.TOKEN_KEY);
    sessionStorage.removeItem(this.USER_KEY);
  }
}
