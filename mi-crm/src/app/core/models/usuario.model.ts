export type RolUsuario = 'ADMINISTRADOR' | 'SUPERVISOR' | 'TRABAJADOR';

export type EstadoUsuario = 'ACTIVO' | 'INACTIVO' | 'BLOQUEADO';

export interface Usuario {
  id: number;
  usuario: string;
  nombres: string;
  apellidos: string;
  correo: string | null;
  telefono: string | null;
  rol: RolUsuario;
  estado: EstadoUsuario | null;
  ultimo_acceso: string | null;
  fecha_creacion: string | null;
  pin: string;
}

export interface MenuItem {
  nombre: string;
  icono: string;
  ruta: string;
}

export interface UsuarioResponse {
  message: string;
  success: boolean;
  total: number;
  usuarios: Usuario[];
}
