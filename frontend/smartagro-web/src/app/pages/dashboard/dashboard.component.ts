import { Component, OnInit, WritableSignal, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, forkJoin, interval, of } from 'rxjs';
import { API_HOST, ApiService } from '../../core/api.service';
import { Alerta, ImagenDron, LecturaCamara, ModoRiego, Parcela, PuntoHumedad, Resumen, RiegoEstado } from '../../core/models';

export interface FotoParcelaGuardada {
  nombre: string;
  url: string;
  humedad?: number;
  tamanoCm?: number;
  fecha?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, DecimalPipe],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private readonly claveFotos = 'smartagro_fotos_parcelas';

  resumen   = signal<Resumen | null>(null);
  parcelas  = signal<Parcela[]>([]);
  riego     = signal<RiegoEstado | null>(null);
  historial = signal<PuntoHumedad[]>([]);
  alertas   = signal<Alerta[]>([]);
  imagenes  = signal<ImagenDron[]>([]);
  fotosPorParcela = signal<Record<string, FotoParcelaGuardada[]>>({});
  lecturaCamara = signal<LecturaCamara | null>(null);
  errorLecturaCamara = signal(false);
  vista     = signal<'RGB' | 'TERMICA'>('RGB');
  error     = signal(false);
  ahora     = signal(new Date());
  lecturaIoTA1 = signal<number | null>(null);
  lecturaIoTA2 = signal<number | null>(null);
  estadoBombaA1 = signal(false);
  estadoBombaA2 = signal(false);
  subiendoLecturasIoT = signal(false);
  mensajeLecturasIoT = signal('');
  errorLecturasIoT = signal(false);

  ultimasAlertas = computed(() => this.alertas().slice(0, 3));
  imgRgb     = computed(() => this.imagenes().find(i => i.tipo === 'RGB' && i.url));
  imgTermica = computed(() => this.imagenes().find(i => i.tipo === 'TERMICA' && i.url));

  /** Línea del historial de humedad (SVG 560x190, eje Y de 0 a 100) */
  chart = computed(() => {
    const datos = this.historial();
    const xMin = 56, xMax = 536;
    const dots = datos.map((d, i) => ({
      x: datos.length === 1 ? (xMin + xMax) / 2 : xMin + (i * (xMax - xMin)) / (datos.length - 1),
      y: this.y(d.valor), v: Math.round(d.valor), h: d.hora
    }));
    return { dots, points: dots.map(d => `${d.x},${d.y}`).join(' ') };
  });

  constructor() {
    // Actualiza datos y fotos cada 4 segundos (sincronizado con el ESP32)
    interval(4000).pipe(takeUntilDestroyed()).subscribe(() => {
      this.cargar();
      this.cargarFotosParcelas();
    });
  }

  ngOnInit() {
    this.cargar();
    this.cargarFotosParcelas();
  }

  cargarFotosParcelas() {
    try {
      const data = JSON.parse(localStorage.getItem(this.claveFotos) || '{}');
      this.fotosPorParcela.set(data);
    } catch {
      this.fotosPorParcela.set({});
    }
  }

  /** Devuelve la última imagen subida para esa parcela (A1, A2, A3, B1, B2, B3) */
  fotoDeParcela(codigo: string): string | null {
    const lista = this.fotosPorParcela()[codigo];
    return lista && lista.length > 0 ? lista[0].url : null;
  }

  fondoParcela(codigo: string, humedad: number): string | null {
    if (this.vista() === 'TERMICA') return this.colorTermico(humedad);
    const foto = this.fotoDeParcela(codigo);
    return foto
      ? `linear-gradient(rgba(15,23,42,0.42), rgba(15,23,42,0.65)), url("${foto}") center/cover no-repeat`
      : null;
  }

  actualizarLecturaIoT(sensor: 1 | 2, event: Event) {
    const entrada = event.target as HTMLInputElement;
    const valor = entrada.value === '' ? null : Number(entrada.value);
    const destino: WritableSignal<number | null> = sensor === 1 ? this.lecturaIoTA1 : this.lecturaIoTA2;
    destino.set(valor !== null && Number.isFinite(valor) && valor >= 0 && valor <= 100 ? valor : null);
    this.mensajeLecturasIoT.set('');
  }

  subirLecturasIoT() {
    const humedadA1 = this.lecturaIoTA1();
    const humedadA2 = this.lecturaIoTA2();
    if (humedadA1 === null || humedadA2 === null) {
      this.errorLecturasIoT.set(true);
      this.mensajeLecturasIoT.set('Ingresa un valor válido entre 0 y 100% para ambos sensores.');
      return;
    }

    this.subiendoLecturasIoT.set(true);
    this.errorLecturasIoT.set(false);
    this.mensajeLecturasIoT.set('');
    forkJoin({
      a1: this.api.enviarLectura(1, humedadA1),
      a2: this.api.enviarLectura(2, humedadA2)
    }).subscribe({
      next: ({ a1, a2 }) => {
        this.estadoBombaA1.set(a1.enRiego);
        this.estadoBombaA2.set(a2.enRiego);
        this.errorLecturasIoT.set(false);
        this.mensajeLecturasIoT.set('Lecturas enviadas correctamente. El mapa se actualizará con los nuevos valores.');
        this.subiendoLecturasIoT.set(false);
        this.cargar();
      },
      error: () => {
        this.errorLecturasIoT.set(true);
        this.mensajeLecturasIoT.set('No se pudieron enviar las lecturas. Verifica la conexión con el backend e inténtalo de nuevo.');
        this.subiendoLecturasIoT.set(false);
        this.cargar();
      }
    });
  }

  cargar() {
    forkJoin({
      resumen: this.api.resumen(),
      parcelas: this.api.parcelas(),
      riego: this.api.riegoEstado(),
      historial: this.api.historial(),
      alertas: this.api.alertas(),
      imagenes: this.api.imagenesDron()
    }).pipe(catchError(() => of(null))).subscribe(r => {
      if (!r) { this.error.set(true); return; }
      this.error.set(false);
      this.resumen.set(r.resumen);
      this.parcelas.set(r.parcelas);

      // Actualización automática de sensores y bombas desde el ESP32
      const p1 = r.parcelas.find(p => p.id === 1);
      const p2 = r.parcelas.find(p => p.id === 2);
      if (p1) {
        this.estadoBombaA1.set(p1.enRiego);
        this.lecturaIoTA1.set(Math.round(p1.humedadActual));
      }
      if (p2) {
        this.estadoBombaA2.set(p2.enRiego);
        this.lecturaIoTA2.set(Math.round(p2.humedadActual));
      }

      this.riego.set(r.riego);
      this.historial.set(r.historial);
      this.alertas.set(r.alertas);
      this.imagenes.set(r.imagenes);
      this.ahora.set(new Date());
    });
  }

  cambiarModo(modo: ModoRiego) {
    this.api.cambiarModo(modo).subscribe(() => this.cargar());
  }

  y(valor: number) { return 160 - (valor / 100) * 140; }

  etiqueta(p: Parcela) { return p.estado === 'RIEGO' ? 'Riego' : p.estado === 'REVISAR' ? 'Revisar' : 'Normal'; }

  /** Mapa térmico: parcelas secas = calientes (rojo), húmedas = frías (azul) */
  colorTermico(h: number) { return h < 30 ? '#d7301f' : h < 45 ? '#f28e2b' : h < 60 ? '#f6d04d' : '#3b7dd8'; }

  url(i?: ImagenDron) { return i?.url ? API_HOST + i.url : ''; }

  imagenCamara(base64?: string) {
    if (!base64) return '';
    return base64.startsWith('data:') || base64.startsWith('http')
      ? base64
      : `data:image/jpeg;base64,${base64}`;
  }
}