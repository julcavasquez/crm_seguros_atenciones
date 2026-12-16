import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Usuario, UsuarioResponse } from '../core/models/usuario.model';

export interface CrearUsuarioDTO {
  usuario: string;
  nombres: string;
  apellidos: string;
  correo: string | null;
  telefono: string | null;
  rol: string;
  pin: string;
  estado: string;
}

export interface CrearUsuarioResponse {
  success: boolean;
  message: string;
  field?: string;
  data?: {
    id: number;
    usuario: string;
    nombres: string;
    apellidos: string;
    correo: string | null;
    telefono: string | null;
    rol: string;
    estado: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class UsuarioService {
  private http = inject(HttpClient);

  // Cambiar por la URL del puerto reenviado en Codespaces
  private apiUrl = 'http://localhost:3000/api/usuarios';

  crearUsuario(datos: CrearUsuarioDTO): Observable<CrearUsuarioResponse> {
    const token = sessionStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.post<CrearUsuarioResponse>(this.apiUrl, datos, { headers });
  }

  listarUsuarios(): Observable<UsuarioResponse> {
    return this.http.get<UsuarioResponse>(this.apiUrl);
  }

  obtenerUsuario(id: number): Observable<{ success: boolean; data: Usuario }> {
    return this.http.get<{ success: boolean; data: Usuario }>(`${this.apiUrl}/${id}`);
  }
}
