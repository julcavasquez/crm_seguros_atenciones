import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { UsuarioService } from '../../services/usuarios';
import { Usuario } from '../../core/models/usuario.model';
import { RegistroUsuario } from '../usuarios/registro-usuario/registro-usuario';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule, RegistroUsuario],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.css',
})
export class UsuariosComponent implements OnInit {
  private usuarioService = inject(UsuarioService);
  private cdr = inject(ChangeDetectorRef);
  usuarios: Usuario[] = [];

  busqueda = '';
  filtroRol = '';
  filtroEstado = '';

  vistaActual: 'LISTADO' | 'REGISTRO' = 'LISTADO';

  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    console.log('Componente Usuarios iniciado');
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.usuarioService
      .listarUsuarios()
      .pipe(
        finalize(() => {
          this.cargando = false;
          console.log('Petición finalizada');
        }),
      )
      .subscribe({
        next: (respuesta) => {
          this.usuarios = [...(respuesta.usuarios ?? [])];
          this.cargando = false;
          console.log(respuesta.usuarios);
          console.log('1. Usuarios recibidos:', this.usuarios);
          console.log('2. Usuarios filtrados:', this.usuariosFiltrados);
          console.log('3. Total:', this.usuariosFiltrados.length);
          this.cdr.detectChanges();
        },

        error: (error) => {
          console.error('Error al cargar usuarios:', error);

          this.mensajeError = error.error?.message || 'No se pudieron cargar los usuarios.';

          this.cargando = false;
        },
      });
  }

  get usuariosFiltrados(): Usuario[] {
    const texto = this.busqueda.trim().toLowerCase();

    return this.usuarios.filter((usuario) => {
      const coincideBusqueda =
        !texto ||
        (usuario.usuario ?? '').toLowerCase().includes(texto) ||
        (usuario.nombres ?? '').toLowerCase().includes(texto) ||
        (usuario.apellidos ?? '').toLowerCase().includes(texto) ||
        (usuario.correo ?? '').toLowerCase().includes(texto);

      const coincideRol = !this.filtroRol || usuario.rol === this.filtroRol;

      const coincideEstado = !this.filtroEstado || usuario.estado === this.filtroEstado;

      return coincideBusqueda && coincideRol && coincideEstado;
    });
  }

  abrirRegistro(): void {
    this.vistaActual = 'REGISTRO';
  }

  volverListado(): void {
    this.vistaActual = 'LISTADO';
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  usuarioRegistrado(): void {
    this.vistaActual = 'LISTADO';
    this.cargarUsuarios();
  }

  contarEstado(estado: string): number {
    return this.usuarios.filter((u) => u.estado === estado).length;
  }

  contarNoActivos(): number {
    return this.usuarios.filter((u) => u.estado !== 'ACTIVO').length;
  }
}
