import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { Alerta } from '../../core/models';

@Component({
  selector: 'app-alertas',
  standalone: true,
  imports: [DatePipe],
  template: `
    <h1 class="page-title">Alertas</h1>
    <p class="page-sub">Avisos generados por los sensores y el sistema de riego.</p>
    <div class="card">
      @for (a of alertas(); track a.id) {
        <div class="item" [class.leida]="a.leida">
          <span>{{ a.tipo === 'CRITICA' ? '🔺' : '✅' }}</span>
          <div class="txt"><strong>{{ a.titulo }}</strong><br><small>{{ a.mensaje }}</small></div>
          <time>{{ a.fecha | date:'dd/MM HH:mm' }}</time>
          @if (!a.leida) { <button class="btn sec" (click)="leer(a)">Marcar leída</button> }
        </div>
      } @empty { <p class="vacio">No hay alertas.</p> }
    </div>
  `,
  styles: [`
    .item { display: flex; gap: 14px; align-items: center; padding: 12px 0; border-bottom: 1px solid #e8eeea; }
    .item.leida { opacity: .55; } .txt { flex: 1; } time { color: var(--suave); font-size: 13px; }
  `]
})
export class AlertasComponent implements OnInit {
  private api = inject(ApiService);
  alertas = signal<Alerta[]>([]);
  ngOnInit() { this.cargar(); }
  cargar() { this.api.alertas().subscribe(a => this.alertas.set(a)); }
  leer(a: Alerta) { this.api.marcarLeida(a.id).subscribe(() => this.cargar()); }
}
