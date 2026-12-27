import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { interval } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { ModoRiego, Parcela, RiegoEstado } from '../../core/models';

@Component({
  selector: 'app-riego',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <h1 class="page-title">Riego</h1>
    <p class="page-sub">Controla el modo de funcionamiento y cada zona.</p>

    <div class="card">
      <h3>Modo de funcionamiento</h3>
      <div class="fila">
        <button class="btn" [class.sec]="estado()?.modo !== 'AUTOMATICO'" (click)="modo('AUTOMATICO')">▶ Automático</button>
        <button class="btn" [class.sec]="estado()?.modo !== 'MANUAL'" (click)="modo('MANUAL')">✋ Manual</button>
      </div>
      @if (estado()?.activo) {
        <p style="margin-top:16px"><b>Riego en proceso</b> — zonas: {{ estado()?.zonasEnRiego?.join(', ') }} — faltan {{ estado()?.minutosRestantes }} min ({{ estado()?.progreso }}%)</p>
      }
    </div>

    <div class="card" style="margin-top:16px">
      <h3>Zonas</h3>
      <table class="tabla">
        <thead><tr><th>Zona</th><th>Humedad</th><th>Estado</th><th></th></tr></thead>
        <tbody>
          @for (p of parcelas(); track p.id) {
            <tr>
              <td><b>{{ p.codigo }}</b></td>
              <td>{{ p.humedadActual | number:'1.0-0' }}%</td>
              <td><span class="badge" [class]="'badge ' + p.estado.toLowerCase()">{{ p.estado }}</span></td>
              <td>
                @if (p.enRiego) { <button class="btn rojo" (click)="detener(p)">Detener</button> }
                @else { <button class="btn" (click)="iniciar(p)">Iniciar</button> }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class RiegoComponent implements OnInit {
  private api = inject(ApiService);
  estado = signal<RiegoEstado | null>(null);
  parcelas = signal<Parcela[]>([]);

  constructor() { interval(5000).pipe(takeUntilDestroyed()).subscribe(() => this.cargar()); }
  ngOnInit() { this.cargar(); }

  cargar() {
    this.api.riegoEstado().subscribe(e => this.estado.set(e));
    this.api.parcelas().subscribe(p => this.parcelas.set(p));
  }
  modo(m: ModoRiego) { this.api.cambiarModo(m).subscribe(() => this.cargar()); }
  iniciar(p: Parcela) { this.api.iniciarRiego(p.id).subscribe(() => this.cargar()); }
  detener(p: Parcela) { this.api.detenerRiego(p.id).subscribe(() => this.cargar()); }
}
