import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { API_HOST, ApiService } from '../../core/api.service';
import { ImagenDron } from '../../core/models';

@Component({
  selector: 'app-dron',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div class="page-heading"><div><span class="eyebrow">MONITOREO AÉREO</span><h1 class="page-title">Imágenes del dron</h1><p class="page-sub">Compara las vistas RGB y térmicas de tus cultivos.</p></div><div class="drone-mark">🚁</div></div>

    <section class="card upload-card">
      <div class="upload-header"><div><h3>Nueva captura</h3><p>Agrega una imagen del cultivo para mantener actualizado el historial.</p></div><span class="upload-icon">↑</span></div>
      <div class="upload-controls">
        <label>Tipo de captura<select [(ngModel)]="tipo"><option value="RGB">Vista RGB</option><option value="TERMICA">Vista térmica</option></select></label>
        <label class="file-label">Selecciona una imagen<input type="file" accept="image/*" (change)="elegir($event)"></label>
        <button class="btn" [disabled]="!archivo || subiendo()" (click)="subir()">{{ subiendo() ? 'Subiendo…' : 'Subir imagen' }}</button>
      </div>
      @if (preview()) { <div class="preview"><img [src]="preview()" alt="Vista previa de la imagen seleccionada"><div><strong>{{ archivo?.name }}</strong><small>Vista {{ tipo === 'RGB' ? 'RGB' : 'térmica' }} · lista para subir</small></div><button (click)="limpiarSeleccion()" aria-label="Quitar imagen">×</button></div> }
      @if (mensaje()) { <p class="feedback" role="status">{{ mensaje() }}</p> }
    </section>

    <div class="gallery-heading"><div><h2>Galería de capturas</h2><p>{{ imagenes().length }} {{ imagenes().length === 1 ? 'imagen guardada' : 'imágenes guardadas' }}</p></div></div>
    <div class="galeria">
      @for (i of imagenes(); track i.id) {
        <article class="card image-card">
          <div class="image-wrap"><img [src]="url(i)" [alt]="i.nombre"><span [class.thermal]="i.tipo === 'TERMICA'">{{ i.tipo === 'RGB' ? '● Vista RGB' : '● Vista térmica' }}</span></div>
          <div class="image-info"><div><strong>{{ i.nombre }}</strong><small>Captura {{ i.tipo === 'RGB' ? 'natural' : 'térmica' }}</small></div><time>{{ i.fecha | date:'dd/MM/yyyy · HH:mm' }}</time></div>
        </article>
      } @empty { <p class="vacio">Aún no hay imágenes subidas. Tu próxima captura aparecerá aquí.</p> }
    </div>
  `,
  styles: [`
    .page-heading { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }.page-heading .page-title { margin-top: 5px; }.eyebrow { color: #388457; letter-spacing: 1.4px; font-size: 11px; font-weight: 800; }.drone-mark { width: 58px; height: 58px; border-radius: 18px; display: grid; place-items: center; background: #e7f3e9; font-size: 27px; }
    .upload-card { border: 1px solid #e5eee7; }.upload-header { display: flex; align-items: flex-start; justify-content: space-between; }.upload-header h3 { margin: 0 0 5px; }.upload-header p, .gallery-heading p { margin: 0; color: var(--suave); font-size: 13px; }.upload-icon { background: #eaf5ed; color: #267c4e; width: 34px; height: 34px; display: grid; place-items: center; border-radius: 10px; font-size: 21px; font-weight: 700; }
    .upload-controls { display: flex; align-items: end; gap: 12px; margin-top: 19px; }.upload-controls label { display: grid; gap: 7px; color: #53665b; font-size: 12px; font-weight: 700; }.upload-controls select { min-width: 165px; }.file-label input { font-size: 12px; max-width: 250px; font-weight: 400; }.upload-controls .btn { white-space: nowrap; }
    .preview { margin-top: 15px; display: flex; align-items: center; gap: 12px; background: #f5f8f6; padding: 8px; border-radius: 12px; max-width: 520px; }.preview img { width: 64px; height: 54px; object-fit: cover; border-radius: 8px; }.preview div { flex: 1; min-width: 0; }.preview strong, .preview small { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }.preview strong { font-size: 13px; }.preview small { color: var(--suave); font-size: 11px; margin-top: 3px; }.preview button { border: 0; background: transparent; color: #738178; cursor: pointer; font-size: 20px; }
    .feedback { color: #28774c; font-size: 13px; margin: 12px 0 0; }.gallery-heading { margin: 28px 0 12px; }.gallery-heading h2 { font-size: 20px; margin: 0 0 4px; }
    .galeria { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; }.image-card { padding: 10px; overflow: hidden; }.image-wrap { position: relative; }.image-wrap img { display: block; width: 100%; height: 205px; object-fit: cover; border-radius: 12px; background: #e7eee9; }.image-wrap span { position: absolute; left: 10px; bottom: 10px; padding: 6px 9px; border-radius: 30px; background: #e3f5e8; color: #17653f; font-size: 11px; font-weight: 700; }.image-wrap span.thermal { background: #fff0dc; color: #a64f14; }
    .image-info { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 4px 3px; }.image-info strong, .image-info small { display: block; }.image-info strong { max-width: 170px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 13px; }.image-info small, .image-info time { color: var(--suave); font-size: 11px; margin-top: 4px; }.image-info time { white-space: nowrap; }
    @media (max-width: 600px) { .upload-controls { align-items: stretch; flex-direction: column; }.upload-controls select { width: 100%; }.upload-controls .btn { align-self: flex-start; }.image-info { align-items: flex-start; flex-direction: column; } }
  `]
})
export class DronComponent implements OnInit, OnDestroy {
  private api = inject(ApiService);
  host = API_HOST;
  imagenes = signal<ImagenDron[]>([]);
  mensaje = signal('');
  subiendo = signal(false);
  preview = signal('');
  tipo = 'RGB';
  archivo?: File;

  ngOnInit() { this.cargar(); }
  ngOnDestroy() { this.limpiarPreview(); }
  cargar() { this.api.imagenesDron().subscribe(l => this.imagenes.set(l.filter(i => i.url))); }
  url(i: ImagenDron) { return i.url?.startsWith('http') ? i.url : this.host + i.url; }

  elegir(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    this.mensaje.set('');
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.mensaje.set('Selecciona un archivo de imagen válido.');
      input.value = '';
      return;
    }
    if (file.size > 10_000_000) {
      this.mensaje.set('La imagen debe pesar menos de 10 MB.');
      input.value = '';
      return;
    }
    this.limpiarPreview();
    this.archivo = file;
    this.preview.set(URL.createObjectURL(file));
  }

  subir() {
    if (!this.archivo || this.subiendo()) return;
    this.subiendo.set(true);
    this.api.subirImagen(this.tipo, this.archivo).subscribe({
      next: () => {
        this.mensaje.set('Imagen subida correctamente.');
        this.archivo = undefined;
        this.limpiarPreview();
        this.subiendo.set(false);
        this.cargar();
      },
      error: () => {
        this.mensaje.set('No se pudo subir la imagen. Revisa la conexión e inténtalo de nuevo.');
        this.subiendo.set(false);
      }
    });
  }

  limpiarSeleccion() {
    this.archivo = undefined;
    this.limpiarPreview();
    this.mensaje.set('');
  }

  private limpiarPreview() {
    const current = this.preview();
    if (current) URL.revokeObjectURL(current);
    this.preview.set('');
  }
}
