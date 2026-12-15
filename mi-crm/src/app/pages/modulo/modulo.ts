import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-modulo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="module-container">
      <h2>{{ titulo }}</h2>
      <p>Bienvenido al módulo de {{ titulo }}.</p>
    </div>
  `,
  styles: [
    `
      .module-container {
        background: white;
        padding: 25px;
        border-radius: 12px;
        min-height: 200px;
        box-shadow: 0 2px 10px #00000008;
      }

      h2 {
        color: #073b79;
        font-weight: 700;
      }

      p {
        color: #6c757d;
      }
    `,
  ],
})
export class Modulo implements OnInit {
  titulo = '';

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.titulo = this.route.snapshot.data['titulo'];
  }
}
