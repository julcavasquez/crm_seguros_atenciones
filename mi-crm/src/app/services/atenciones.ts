import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Contacto {
  id: number;
  telefono_whatsapp: string;
  nombre: string | null;
  correo?: string | null;
  telefono?: string | null;
}

export interface Cliente {
  id: number;
  tipo_cliente: 'PERSONA_NATURAL' | 'EMPRESA';
  tipo_documento?: string | null;
  numero_documento?: string | null;
  nombres?: string | null;
  apellidos?: string | null;
  razon_social?: string | null;
  correo?: string | null;
  telefono?: string | null;
  direccion?: string | null;
}

export interface ContactoBusquedaResponse {
  success: boolean;
  encontrado: boolean;
  contacto?: Contacto;
  clientes?: Cliente[];
}

export interface NuevaAtencionRequest {
  contacto: {
    id: number | null;
    telefono_whatsapp: string;
    nombre: string | null;
  };
  cliente: {
    id: number | null;
    tipo_cliente: 'PERSONA_NATURAL' | 'EMPRESA' | null;
    tipo_documento: string | null;
    numero_documento: string | null;
    nombres: string | null;
    apellidos: string | null;
    razon_social: string | null;
  } | null;
  atencion: {
    canal: string;
    tipo_atencion: string;
    tipo_seguro: string | null;
    motivo: string;
    prioridad: string;
    estado: string;
  };
}

export interface NuevaAtencionResponse {
  success: boolean;
  message: string;
  atencion: {
    id: number;
    codigo: string;
    estado: string;
  };
}

@Injectable({
  providedIn: 'root',
})
export class AtencionService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api';

  buscarContacto(telefono: string): Observable<ContactoBusquedaResponse> {
    const params = new HttpParams().set('telefono', telefono);

    return this.http.get<ContactoBusquedaResponse>(`${this.apiUrl}/contactos/buscar`, { params });
  }

  obtenerClientesContacto(idContacto: number): Observable<{
    success: boolean;
    clientes: Cliente[];
  }> {
    return this.http.get<{
      success: boolean;
      clientes: Cliente[];
    }>(`${this.apiUrl}/contactos/${idContacto}/clientes`);
  }

  registrarAtencion(datos: NuevaAtencionRequest): Observable<NuevaAtencionResponse> {
    return this.http.post<NuevaAtencionResponse>(`${this.apiUrl}/atenciones`, datos);
  }
}
