import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { RolUsuario } from '../../../core/models/usuario.model';

@Component({
  selector: 'app-registro-usuario',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  styleUrl: './registro-usuario.css',
  templateUrl: './registro-usuario.html',
})
export class RegistroUsuario {
  @Output() cancelar = new EventEmitter<void>();
  @Output() registrado = new EventEmitter<void>();
  formulario: FormGroup;

  mostrarPin = false;
  mostrarConfirmarPin = false;
  enviado = false;

  constructor(private fb: FormBuilder) {
    this.formulario = this.fb.group(
      {
        usuario: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(50)]],

        nombres: ['', [Validators.required, Validators.maxLength(100)]],

        apellidos: ['', [Validators.required, Validators.maxLength(100)]],

        correo: ['', [Validators.email, Validators.maxLength(150)]],

        telefono: ['', [Validators.maxLength(20)]],

        rol: ['TRABAJADOR' as RolUsuario, [Validators.required]],

        pin: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],

        confirmarPin: ['', [Validators.required]],

        estado: ['ACTIVO', [Validators.required]],
      },
      {
        validators: this.validarPin,
      },
    );
  }

  // Validar que ambos PIN sean iguales
  validarPin(control: AbstractControl): ValidationErrors | null {
    const pin = control.get('pin')?.value;
    const confirmarPin = control.get('confirmarPin')?.value;

    if (!pin || !confirmarPin) {
      return null;
    }

    return pin === confirmarPin ? null : { pinNoCoincide: true };
  }

  // Acceso rápido a los controles
  get f() {
    return this.formulario.controls;
  }

  registrarUsuario(): void {
    this.enviado = true;

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.value;

    // Datos que enviaremos a la API
    const nuevoUsuario = {
      usuario: datos.usuario.trim(),
      nombres: datos.nombres.trim(),
      apellidos: datos.apellidos.trim(),
      correo: datos.correo?.trim() || null,
      telefono: datos.telefono?.trim() || null,
      rol: datos.rol,
      pin: datos.pin,
      estado: datos.estado,
    };

    console.log('Usuario para registrar:', nuevoUsuario);

    // Aquí conectaremos el servicio HTTP de Node.js.
  }

  limpiarFormulario(): void {
    this.formulario.reset({
      usuario: '',
      nombres: '',
      apellidos: '',
      correo: '',
      telefono: '',
      rol: 'TRABAJADOR',
      pin: '',
      confirmarPin: '',
      estado: 'ACTIVO',
    });

    this.enviado = false;
    this.mostrarPin = false;
    this.mostrarConfirmarPin = false;
  }
}
