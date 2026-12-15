import { Component, ElementRef, QueryList, ViewChildren } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; // 1. Agrega esta importación
import { MenuItem, Usuario, RolUsuario } from '../../../core/models/usuario.model';
export const ROLES_USUARIO = {
  ADMINISTRADOR: 'ADMINISTRADOR',
  SUPERVISOR: 'SUPERVISOR',
  TRABAJADOR: 'TRABAJADOR',
} as const;

export const ESTADO_USUARIO = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
  BLOQUEADO: 'BLOQUEADO',
} as const;

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  @ViewChildren('pinInput')
  pinInputs!: QueryList<ElementRef<HTMLInputElement>>;

  usuario = '';

  pin: string[] = ['', '', '', '', '', ''];

  mostrarPin = false;
  cargando = false;
  mensajeError = '';
  sesionIniciada = false;
  usuarioLogueado: Usuario | null = null;
  constructor(private router: Router) {}

  // Obtener PIN completo
  get pinCompleto(): string {
    return this.pin.join('');
  }

  // Escribir un dígito y avanzar
  manejarPin(event: Event, indice: number): void {
    const input = event.target as HTMLInputElement;

    const valor = input.value.replace(/\D/g, '');

    this.mensajeError = '';

    if (valor.length > 1) {
      this.distribuirPin(valor);
      return;
    }

    this.pin[indice] = valor.slice(0, 1);
    input.value = this.pin[indice];

    if (this.pin[indice] && indice < 5) {
      this.enfocarCasilla(indice + 1);
    }

    // Crear una nueva referencia para actualizar Angular
    this.pin = [...this.pin];
  }

  // Controlar Backspace y flechas
  manejarTecla(event: KeyboardEvent, indice: number): void {
    if (event.key === 'Backspace') {
      if (!this.pin[indice] && indice > 0) {
        event.preventDefault();

        this.pin[indice - 1] = '';
        this.pin = [...this.pin];

        this.enfocarCasilla(indice - 1);
      }

      return;
    }

    if (event.key === 'ArrowLeft' && indice > 0) {
      event.preventDefault();
      this.enfocarCasilla(indice - 1);
    }

    if (event.key === 'ArrowRight' && indice < 5) {
      event.preventDefault();
      this.enfocarCasilla(indice + 1);
    }
  }

  // Pegar los seis dígitos
  pegarPin(event: ClipboardEvent): void {
    event.preventDefault();

    const texto = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) ?? '';

    if (texto) {
      this.distribuirPin(texto);
    }
  }

  // Distribuir los dígitos en las casillas
  distribuirPin(valor: string): void {
    const digitos = valor.replace(/\D/g, '').slice(0, 6);

    this.pin = Array.from({ length: 6 }, (_, indice) => digitos[indice] || '');

    this.mensajeError = '';

    const siguiente = Math.min(digitos.length, 5);

    this.enfocarCasilla(siguiente);
  }

  // Enfocar una casilla
  enfocarCasilla(indice: number): void {
    const casillas = this.pinInputs.toArray();

    casillas[indice]?.nativeElement.focus();
  }

  // Limpiar PIN
  limpiarPin(): void {
    this.pin = ['', '', '', '', '', ''];

    setTimeout(() => {
      this.enfocarCasilla(0);
    });
  }

  // Usuarios de prueba
  private usuarios: Usuario[] = [
    {
      id: 1,
      usuario: 'admin',
      nombres: 'Administrador',
      apellidos: 'Principal',
      pin: '123456',
      correo: null,
      telefono: null,
      rol: ROLES_USUARIO.ADMINISTRADOR,
      estado: ESTADO_USUARIO.ACTIVO,
      ultimo_acceso: null,
      fecha_creacion: null,
    },
  ];

  menuActual: MenuItem[] = [];
  moduloActual = 'Dashboard';

  // Iniciar sesión
  iniciarSesion(): void {
    this.mensajeError = '';

    if (!this.usuario.trim()) {
      this.mensajeError = 'Ingrese su usuario.';
      return;
    }

    if (this.pinCompleto.length !== 6) {
      this.mensajeError = 'Ingrese los 6 dígitos de su PIN.';
      return;
    }

    this.cargando = true;

    /*
      AQUÍ CONECTAREMOS EL AUTHSERVICE.

      El backend Node.js verificará:
      1. Usuario.
      2. PIN mediante bcrypt.
      3. Estado del usuario.
      4. Rol y permisos.
      5. Generación del token JWT.

      No almacenar ni validar el PIN real
      directamente en el frontend.
    */

    const encontrado = this.usuarios.find(
      (u) =>
        u.usuario.toLowerCase() === this.usuario.trim().toLowerCase() &&
        u.pin === this.pin.join(''),
    );

    if (!encontrado) {
      this.mensajeError = 'Usuario o PIN incorrecto.';
      return;
    }
    const { pin, ...usuarioSesion } = encontrado;

    sessionStorage.setItem('usuario', JSON.stringify(usuarioSesion));

    this.router.navigate(['/dashboard/inicio']);

    this.cargando = false;

    this.mensajeError = 'El formulario está listo. Falta conectar el servicio de autenticación.';
  }
}
