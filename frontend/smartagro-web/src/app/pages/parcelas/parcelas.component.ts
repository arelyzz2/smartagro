import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Parcela } from '../../core/models';

export interface FotoGuardada {
  nombre: string;
  url: string;
  humedad?: number;
  tamanoCm?: number;
  fecha?: string;
}

@Component({
  selector: 'app-parcelas',
  standalone: true,
  imports: [DecimalPipe, FormsModule],
  template: `
    <h1 class="page-title">Parcelas</h1>
    <p class="page-sub">Monitorea la humedad, el riego y las condiciones visuales de cada zona.</p>

    <div class="card table-card">
      <table class="tabla">
        <thead><tr><th>Código</th><th>Área (ha)</th><th>Humedad</th><th>Estado</th><th>Riego</th><th></th></tr></thead>
        <tbody>
          @for (p of parcelas(); track p.id) {
            <tr>
              <td><b>{{ p.codigo }}</b></td>
              <td>{{ p.areaHa | number:'1.2-2' }}</td>
              <td>{{ p.humedadActual | number:'1.0-1' }}%</td>
              <td><span class="badge" [class]="'badge ' + p.estado.toLowerCase()">{{ p.estado }}</span></td>
              <td>{{ p.enRiego ? '💧 En riego' : '—' }}</td>
              <td>
                @if (p.enRiego) { <button class="btn rojo" (click)="detener(p)">Detener</button> }
                @else { <button class="btn" (click)="iniciar(p)">Iniciar riego</button> }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>

    <section class="photo-section">
      <div class="photo-heading">
        <div>
          <h2>Fotos de tus parcelas</h2>
          <p>Agrega o revisa imágenes sincronizadas con Cámara IR (hojas, frutos y suelo).</p>
        </div>
        <span>📷 Inspección visual</span>
      </div>
      <div class="photo-grid">
        @for (p of parcelas(); track p.id) {
          <article class="card photo-parcel">
            <header>
              <div>
                <strong>{{ p.codigo }}</strong>
                <small>{{ p.areaHa | number:'1.2-2' }} ha · {{ p.estado }}</small>
              </div>
              <label class="upload-btn" [attr.for]="'fotos-' + p.id">＋ Agregar fotos</label>
              <input [id]="'fotos-' + p.id" type="file" accept="image/*" multiple (change)="agregarFotos($event, p.codigo)" hidden>
            </header>

            @if (fotosDe(p.codigo).length) {
              <div class="photo-thumbs">
                @for (foto of fotosDe(p.codigo); track $index) {
                  <figure>
                    <img [src]="foto.url" [alt]="'Foto de ' + p.codigo + ': ' + foto.nombre">
                    <figcaption>
                      <div class="cap-text">
                        <span class="cap-name" [title]="foto.nombre">{{ foto.nombre }}</span>
                        @if (foto.humedad !== undefined) {
                          <small class="cap-meta">💧 {{ foto.humedad }}% @if (foto.tamanoCm) { · ~{{ foto.tamanoCm }} cm }</small>
                        }
                      </div>
                      <button type="button" (click)="quitarFoto(p.codigo, $index)" aria-label="Quitar foto">×</button>
                    </figcaption>
                  </figure>
                }
              </div>
            } @else {
              <label class="drop-area" [attr.for]="'fotos-' + p.id">
                <span>🌿</span>
                <b>Sube una foto de esta parcela</b>
                <small>JPG, PNG o WEBP · máximo 8 fotos por parcela</small>
              </label>
            }
          </article>
        } @empty { <p class="vacio">Carga parcelas para agregar imágenes.</p> }
      </div>
      @if (fotoError()) { <p class="photo-error" role="alert">{{ fotoError() }}</p> }
      <p class="photo-note">Las imágenes se guardan en este navegador y se sincronizan automáticamente con el módulo Cámara IR.</p>
    </section>

    <div class="card sensor-card">
      <h3>Emulador de sensores</h3>
      <p class="page-sub" style="margin-bottom:12px">Envía una lectura de humedad como lo haría un sensor (si baja de 30% y el modo es Automático, se inicia el riego).</p>
      <div class="fila">
        <select [(ngModel)]="parcelaId">
          @for (p of parcelas(); track p.id) { <option [ngValue]="p.id">{{ p.codigo }}</option> }
        </select>
        <input type="number" min="0" max="100" [(ngModel)]="valor" placeholder="Humedad %">
        <button class="btn" (click)="enviar()">Enviar lectura</button>
        <button class="btn sec" (click)="simular()">Simular todos los sensores</button>
      </div>
    </div>
  `,
  styles: [`
    .table-card { overflow-x: auto; }
    .photo-section { margin-top: 28px; }
    .photo-heading { display: flex; justify-content: space-between; align-items: center; gap: 16px; margin-bottom: 14px; }
    .photo-heading h2 { margin: 0 0 4px; font-size: 20px; }
    .photo-heading p { margin: 0; color: var(--suave); font-size: 13px; }
    .photo-heading > span { color: #2e7c50; background: #e8f4eb; border-radius: 30px; padding: 8px 12px; font-size: 12px; font-weight: 700; white-space: nowrap; }
    .photo-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 14px; }
    .photo-parcel { min-width: 0; }
    .photo-parcel header { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .photo-parcel header strong, .photo-parcel header small { display: block; }
    .photo-parcel header small { color: var(--suave); margin-top: 4px; font-size: 11px; }
    .upload-btn { background: #e8f4eb; border-radius: 8px; color: #17653f; padding: 8px 10px; cursor: pointer; font-size: 12px; font-weight: 700; white-space: nowrap; }
    .upload-btn:hover { background: #d7eddd; }
    .drop-area { min-height: 130px; margin-top: 16px; border: 1px dashed #b6cbbd; border-radius: 12px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px; cursor: pointer; color: #365b46; text-align: center; }
    .drop-area span { font-size: 24px; }
    .drop-area small { color: var(--suave); font-size: 11px; }
    .photo-thumbs { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; margin-top: 14px; }
    .photo-thumbs figure { margin: 0; position: relative; overflow: hidden; border-radius: 10px; background: #edf3ee; }
    .photo-thumbs img { width: 100%; height: 125px; display: block; object-fit: cover; }
    .photo-thumbs figcaption { display: flex; justify-content: space-between; align-items: center; gap: 6px; padding: 6px 8px; color: #53665b; font-size: 11px; }
    .cap-text { display: grid; min-width: 0; gap: 2px; }
    .cap-name { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-weight: 600; color: #163022; }
    .cap-meta { color: #28774c; font-size: 10px; font-weight: 700; }
    .photo-thumbs figcaption button { border: 0; background: #fbe7e3; color: #a13a2e; border-radius: 50%; width: 22px; height: 22px; flex-shrink: 0; cursor: pointer; font-size: 16px; line-height: 1; }
    .photo-error { color: #b33227; font-size: 13px; }
    .photo-note { color: var(--suave); font-size: 11px; margin: 10px 0; }
    .sensor-card { margin-top: 22px; }
    @media (max-width: 560px) { .photo-heading { align-items: flex-start; flex-direction: column; } .photo-grid { grid-template-columns: 1fr; } }
  `]
})
export class ParcelasComponent implements OnInit {
  private api = inject(ApiService);
  private readonly claveFotos = 'smartagro_fotos_parcelas';

  parcelas = signal<Parcela[]>([]);
  fotosPorParcela = signal<Record<string, FotoGuardada[]>>({});
  fotoError = signal('');
  parcelaId?: number;
  valor = 50;

  ngOnInit() {
    this.cargar();
    this.cargarFotos();
  }

  cargar() {
    this.api.parcelas().subscribe(p => {
      this.parcelas.set(p);
      this.parcelaId ??= p[0]?.id;
    });
  }

  cargarFotos() {
    try {
      const data = JSON.parse(localStorage.getItem(this.claveFotos) || '{}');
      this.fotosPorParcela.set(data);
    } catch {
      this.fotosPorParcela.set({});
    }
  }

  private guardarFotos(mapa: Record<string, FotoGuardada[]>) {
    try {
      localStorage.setItem(this.claveFotos, JSON.stringify(mapa));
      this.fotosPorParcela.set({ ...mapa });
    } catch {
      this.fotoError.set('El almacenamiento local está lleno. Elimina algunas fotos para agregar nuevas.');
    }
  }

  iniciar(p: Parcela) { this.api.iniciarRiego(p.id).subscribe(() => this.cargar()); }
  detener(p: Parcela) { this.api.detenerRiego(p.id).subscribe(() => this.cargar()); }
  enviar() { if (this.parcelaId) this.api.enviarLectura(this.parcelaId, this.valor).subscribe(() => this.cargar()); }
  simular() { this.api.simularLecturas().subscribe(() => this.cargar()); }

  fotosDe(codigo: string): FotoGuardada[] {
    return this.fotosPorParcela()[codigo] ?? [];
  }

  agregarFotos(event: Event, codigo: string) {
    const input = event.target as HTMLInputElement;
    const seleccionadas = Array.from(input.files ?? []);
    input.value = '';
    this.fotoError.set('');

    const actuales = this.fotosDe(codigo).length;
    const disponibles = Math.max(0, 8 - actuales);

    if (seleccionadas.some(file => !file.type.startsWith('image/'))) {
      this.fotoError.set('Solo puedes agregar archivos de imagen.');
      return;
    }
    if (seleccionadas.some(file => file.size > 8_000_000)) {
      this.fotoError.set('Cada imagen debe pesar menos de 8 MB.');
      return;
    }
    if (seleccionadas.length > disponibles) {
      this.fotoError.set(`Puedes agregar hasta ${disponibles} foto(s) más a esta parcela.`);
      return;
    }

    seleccionadas.forEach(file => {
      const lector = new FileReader();
      lector.onload = (e: ProgressEvent<FileReader>) => {
        const url = e.target?.result as string;
        if (!url) return;
        const mapa = { ...this.fotosPorParcela() };
        if (!mapa[codigo]) mapa[codigo] = [];
        mapa[codigo] = [
          { nombre: file.name, url, fecha: new Date().toLocaleString() },
          ...mapa[codigo]
        ];
        this.guardarFotos(mapa);
      };
      lector.readAsDataURL(file);
    });
  }

  quitarFoto(codigo: string, indice: number) {
    const mapa = { ...this.fotosPorParcela() };
    if (!mapa[codigo]) return;
    mapa[codigo] = mapa[codigo].filter((_, i) => i !== indice);
    this.guardarFotos(mapa);
  }
}