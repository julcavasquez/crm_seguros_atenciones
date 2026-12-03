import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms'; // 1. Agrega esta importación
@Component({
  imports: [FormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  usuario = '';
  pin = '';

  mostrarPin = false;
  cargando = false;
  mensajeError = '';

  constructor(private router: Router) {}

  iniciarSesion(): void {
    this.mensajeError = '';

    if (!this.usuario.trim() || !this.pin.trim()) {
      this.mensajeError = 'Ingrese su usuario y PIN.';
      return;
    }

    this.cargando = true;

    // Aquí se conectará con AuthService y Node.js.
    // No validar credenciales reales directamente en Angular.

    this.cargando = false;

    // Ejemplo de navegación cuando el backend
    // confirme que el usuario es válido:
    // this.router.navigate(['/dashboard']);

    this.mensajeError = 'Conecta este formulario con el servicio de autenticación.';
  }
}
