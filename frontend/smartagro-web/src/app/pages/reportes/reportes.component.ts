import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { Parcela, PuntoHumedad } from '../../core/models';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <header class="reports-header">
      <div><span class="eyebrow">ANÁLISIS DEL CULTIVO</span><h1 class="page-title">Reportes</h1><p class="page-sub">Consulta el estado de tus parcelas y la evolución de la humedad.</p></div>
      <button class="btn export" (click)="csv()">↓ <span>Descargar reporte</span></button>
    </header>

    <section class="summary-grid">
      <article class="summary-card"><span class="summary-icon green">🌾</span><div><small>Parcelas monitoreadas</small><strong>{{ parcelas().length }}</strong></div><i class="summary-deco">❧</i></article>
      <article class="summary-card"><span class="summary-icon blue">💧</span><div><small>Humedad promedio</small><strong>{{ humedadPromedio() | number:'1.0-0' }}<em>%</em></strong></div><i class="summary-deco">❧</i></article>
      <article class="summary-card"><span class="summary-icon orange">⚑</span><div><small>Necesitan atención</small><strong>{{ criticas() }}</strong></div><i class="summary-deco">❧</i></article>
    </section>

    <section class="card report-card">
      <div class="section-title"><div><span class="section-icon">📍</span><div><h2>Estado por parcela</h2><p>Detalle de humedad y condición actual de cada zona.</p></div></div><span class="count">{{ parcelas().length }} zonas</span></div>
      <div class="table-wrap">
        <table class="tabla">
          <thead><tr><th>Parcela</th><th>Superficie</th><th>Humedad actual</th><th>Estado</th><th>Riego</th></tr></thead>
          <tbody>
            @for (p of parcelas(); track p.id) {
              <tr>
                <td><span class="code-chip">{{ p.codigo }}</span></td>
                <td>{{ p.areaHa | number:'1.2-2' }} ha</td>
                <td><div class="humidity"><span>{{ p.humedadActual | number:'1.0-1' }}%</span><div><i [style.width.%]="p.humedadActual" [class.low]="p.humedadActual < 30"></i></div></div></td>
                <td><span class="status" [class]="p.estado.toLowerCase()">{{ etiqueta(p.estado) }}</span></td>
                <td>{{ p.enRiego ? '💧 Activo' : '—' }}</td>
              </tr>
            } @empty { <tr><td colspan="5" class="empty-cell">Todavía no hay parcelas para mostrar.</td></tr> }
          </tbody>
        </table>
      </div>
    </section>

    <section class="card history-card">
      <div class="section-title"><div><span class="section-icon history">▥</span><div><h2>Historial de humedad</h2><p>Lecturas promedio registradas durante el día.</p></div></div><span class="count">{{ historial().length }} lecturas</span></div>
      @if (historial().length) {
        <div class="history-chart" role="img" aria-label="Gráfico de historial de humedad">
          @for (h of historial(); track h.hora) {
            <div class="history-point"><strong>{{ h.valor | number:'1.0-0' }}%</strong><div class="bar-track"><i [style.height.%]="h.valor" [class.low]="h.valor < 30"></i></div><span>{{ h.hora }}</span></div>
          }
        </div>
      } @else { <p class="empty-history">Aún no hay lecturas de humedad disponibles.</p> }
      <div class="history-legend"><i></i> Humedad promedio <span>Escala de 0 a 100%</span></div>
    </section>
  `,
  styles: [`
    .reports-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; margin-bottom: 20px; }.reports-header .page-title { margin: 5px 0 4px; }.eyebrow { color: #388457; letter-spacing: 1.4px; font-size: 11px; font-weight: 800; }.export { white-space: nowrap; padding: 11px 15px; }.export span { margin-left: 5px; }
    .summary-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 18px; }.summary-card { position: relative; overflow: hidden; display: flex; align-items: center; gap: 13px; padding: 18px; background: #fff; border: 1px solid #e8efea; border-radius: 16px; box-shadow: 0 2px 10px rgba(20,60,40,.05); }.summary-icon { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 13px; font-size: 21px; }.summary-icon.green { background: #e6f4e9; }.summary-icon.blue { background: #e5f2fb; }.summary-icon.orange { background: #fff0e2; }.summary-card small { display: block; color: var(--suave); font-size: 12px; }.summary-card strong { display: block; margin-top: 4px; font-size: 26px; }.summary-card em { color: var(--suave); font-size: 14px; font-style: normal; margin-left: 2px; }.summary-deco { position: absolute; right: 6px; bottom: -23px; color: #eaf3ec; font-size: 84px; transform: rotate(25deg); }
    .report-card, .history-card { padding: 20px; }.history-card { margin-top: 16px; }.section-title { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }.section-title > div { display: flex; align-items: center; gap: 11px; }.section-icon { width: 40px; height: 40px; display: grid; place-items: center; border-radius: 12px; background: #e8f4eb; }.section-icon.history { color: #297c4e; font-weight: 800; font-size: 23px; }.section-title h2 { margin: 0 0 4px; font-size: 17px; }.section-title p { margin: 0; color: var(--suave); font-size: 12px; }.count { color: #267c4e; background: #eaf5ed; border-radius: 30px; padding: 7px 10px; white-space: nowrap; font-size: 11px; font-weight: 700; }
    .table-wrap { overflow-x: auto; }.tabla { min-width: 650px; }.tabla th { font-size: 11px; text-transform: uppercase; letter-spacing: .3px; }.tabla td { font-size: 13px; }.code-chip { display: inline-block; background: #f0f5f1; padding: 5px 9px; border-radius: 7px; color: #254c36; font-weight: 700; }.humidity { min-width: 125px; }.humidity > span { display: block; font-weight: 700; margin-bottom: 5px; }.humidity > div { height: 5px; border-radius: 9px; background: #edf2ee; overflow: hidden; }.humidity i { display: block; height: 100%; background: #43a968; border-radius: inherit; }.humidity i.low { background: #de6d49; }
    .status { display: inline-block; padding: 5px 9px; border-radius: 30px; font-size: 11px; font-weight: 700; }.status.normal { background: #e4f4e9; color: #237b4d; }.status.revisar { background: #fff2d6; color: #946914; }.status.riego { background: #fce8e4; color: #b83d2d; }.empty-cell { text-align: center !important; color: var(--suave); padding: 24px !important; }
    .history-chart { display: flex; align-items: stretch; gap: 10px; min-height: 200px; padding: 12px 6px 0; border-bottom: 1px solid #dfe8e2; overflow-x: auto; }.history-point { flex: 1; min-width: 38px; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 8px; }.history-point strong { color: #2b7049; font-size: 11px; }.bar-track { height: 135px; width: min(28px, 70%); display: flex; align-items: flex-end; background: linear-gradient(to bottom, #f8faf8, #f0f5f1); border-radius: 8px 8px 3px 3px; overflow: hidden; }.bar-track i { display: block; width: 100%; min-height: 3px; background: linear-gradient(180deg, #70bf7c, #258151); border-radius: 8px 8px 0 0; }.bar-track i.low { background: linear-gradient(180deg, #f0a166, #d95f46); }.history-point span { color: var(--suave); font-size: 10px; margin-bottom: 8px; }.empty-history { color: var(--suave); padding: 18px 0; }.history-legend { display: flex; align-items: center; gap: 7px; margin-top: 14px; color: #566a5e; font-size: 11px; }.history-legend i { width: 8px; height: 8px; border-radius: 50%; background: #328d59; }.history-legend span { margin-left: auto; color: var(--suave); }
    @media (max-width: 760px) { .summary-grid { grid-template-columns: 1fr; }.reports-header { align-items: flex-start; flex-direction: column; }.export { align-self: stretch; }.section-title p { max-width: 230px; } }
  `]
})
export class ReportesComponent implements OnInit {
  private api = inject(ApiService);
  parcelas = signal<Parcela[]>([]);
  historial = signal<PuntoHumedad[]>([]);
  humedadPromedio = computed(() => {
    const parcelas = this.parcelas();
    return parcelas.length ? parcelas.reduce((total, p) => total + p.humedadActual, 0) / parcelas.length : 0;
  });
  criticas = computed(() => this.parcelas().filter(p => p.estado === 'RIEGO' || p.estado === 'REVISAR').length);

  ngOnInit() {
    this.api.parcelas().subscribe(p => this.parcelas.set(p));
    this.api.historial().subscribe(h => this.historial.set(h));
  }

  etiqueta(estado: Parcela['estado']) {
    return estado === 'RIEGO' ? 'Riego' : estado === 'REVISAR' ? 'Revisar' : 'Normal';
  }

  csv() {
    const filas = [
      ['Parcela', 'Área (ha)', 'Humedad (%)', 'Estado', 'Riego'],
      ...this.parcelas().map(p => [p.codigo, p.areaHa, p.humedadActual, this.etiqueta(p.estado), p.enRiego ? 'Activo' : 'Inactivo'])
    ];
    const contenido = '\uFEFF' + filas.map(fila => fila.map(valor => `"${String(valor).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'reporte-parcelas.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
