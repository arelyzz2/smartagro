import { Component, ElementRef, OnInit, ViewChild, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ApiService } from '../../core/api.service';

export interface FotoParcela {
  nombre: string;
  url: string;
  humedad: number;
  tamanoCm: number;
  fecha: string;
}

interface ParcelaDestino {
  id: number;
  codigo: string;
  areaHa: number;
  canalIoT: string;
}

@Component({
  selector: 'app-camara-ir',
  standalone: true,
  templateUrl: './camara-ir.component.html',
  styleUrl: './camara-ir.component.scss'
})
export class CamaraIrComponent implements OnInit {
  @ViewChild('canvas') private canvasElement!: ElementRef<HTMLCanvasElement>;

  private http = inject(HttpClient);
  private api = inject(ApiService);
  private readonly apiHumedadUrl = '/api/humedad';
  private readonly claveFotos = 'smartagro_fotos_parcelas';

  parcelasDisponibles = signal<ParcelaDestino[]>([
    { id: 1, codigo: 'A1', areaHa: 0.84, canalIoT: 'ESP32 · Sensor 1 / Relé 1 / Bomba 1' },
    { id: 2, codigo: 'A2', areaHa: 0.84, canalIoT: 'ESP32 · Sensor 2 / Relé 2 / Bomba 2' },
    { id: 3, codigo: 'A3', areaHa: 0.83, canalIoT: 'Monitoreo Visual' },
    { id: 4, codigo: 'B1', areaHa: 0.83, canalIoT: 'Monitoreo Visual' },
    { id: 5, codigo: 'B2', areaHa: 0.83, canalIoT: 'Monitoreo Visual' },
    { id: 6, codigo: 'B3', areaHa: 0.83, canalIoT: 'Monitoreo Visual' }
  ]);

  parcelaSeleccionada = signal('A1');
  parcelaIdSeleccionada = signal(1);
  canalIoTSeleccionado = signal('ESP32 · Sensor 1 / Relé 1 / Bomba 1');
  superficieSeleccionada = computed(() =>
    this.parcelasDisponibles().find(p => p.codigo === this.parcelaSeleccionada())?.areaHa ?? 0
  );
  nombreArchivo = signal('captura_movil.jpg');

  imagenCargada = signal(false);
  humedad = signal(0);
  tamanoAproxCm = signal(0);
  coberturaFoliar = signal(0);
  recomendacion = signal<'REGAR' | 'NO REGAR' | null>(null);
  diagnosticoTexto = signal('');
  enviando = signal(false);
  mensaje = signal('');
  horaLectura = signal('');

  // Galería de fotos guardadas de la parcela actual (para ver y eliminar)
  fotosParcelaActual = signal<FotoParcela[]>([]);

  ngOnInit() {
    this.cargarFotosDeParcela(this.parcelaSeleccionada());
    this.api.parcelas().subscribe({
      next: parcelas => {
        if (!parcelas.length) return;
        const destinos = parcelas.map(p => ({
          id: p.id,
          codigo: p.codigo,
          areaHa: p.areaHa,
          canalIoT: this.canalIoTDeParcela(p.id)
        }));
        this.parcelasDisponibles.set(destinos);
        const seleccionada = destinos.find(p => p.codigo === this.parcelaSeleccionada()) ?? destinos[0];
        this.seleccionarParcela(seleccionada);
      },
      error: () => this.mensaje.set('No se pudieron actualizar las parcelas; se conserva la selección disponible.')
    });
  }

  cambiarParcela(event: Event) {
    const select = event.target as HTMLSelectElement;
    const encontrada = this.parcelasDisponibles().find(p => p.codigo === select.value);
    if (encontrada) this.seleccionarParcela(encontrada);
  }

  private seleccionarParcela(parcela: ParcelaDestino) {
    this.parcelaSeleccionada.set(parcela.codigo);
    this.parcelaIdSeleccionada.set(parcela.id);
    this.canalIoTSeleccionado.set(parcela.canalIoT);
    this.cargarFotosDeParcela(parcela.codigo);
    this.imagenCargada.set(false);
    this.humedad.set(0);
    this.tamanoAproxCm.set(0);
    this.coberturaFoliar.set(0);
    this.recomendacion.set(null);
    this.diagnosticoTexto.set('');
    this.mensaje.set('');
  }

  private canalIoTDeParcela(id: number) {
    if (id === 1) return 'ESP32 · Sensor 1 / Relé 1 / Bomba 1';
    if (id === 2) return 'ESP32 · Sensor 2 / Relé 2 / Bomba 2';
    return 'Monitoreo Visual';
  }

  cargarFotosDeParcela(parcela: string) {
    try {
      const todas = JSON.parse(localStorage.getItem(this.claveFotos) || '{}');
      this.fotosParcelaActual.set(todas[parcela] || []);
    } catch {
      this.fotosParcelaActual.set([]);
    }
  }

  eliminarFoto(indice: number) {
    const parcela = this.parcelaSeleccionada();
    try {
      const todas = JSON.parse(localStorage.getItem(this.claveFotos) || '{}');
      if (Array.isArray(todas[parcela])) {
        todas[parcela].splice(indice, 1);
        localStorage.setItem(this.claveFotos, JSON.stringify(todas));
        this.fotosParcelaActual.set([...todas[parcela]]);
        this.mensaje.set(`🗑️ Foto eliminada de Parcela ${parcela}.`);
      }
    } catch {
      this.mensaje.set('⚠️ No se pudo eliminar la foto.');
    }
  }

  onImagenSeleccionada(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const archivo = input.files[0];
    this.nombreArchivo.set(archivo.name);
    const lector = new FileReader();

    lector.onload = (e: ProgressEvent<FileReader>) => {
      const resultado = e.target?.result as string;
      if (!resultado) return;

      const img = new Image();
      img.src = resultado;
      img.onload = () => {
        this.procesarYDiagnosticar(img);
      };
    };

    lector.readAsDataURL(archivo);
    input.value = ''; // Permite volver a subir la misma imagen si se desea modificar
  }

  private procesarYDiagnosticar(img: HTMLImageElement) {
    const canvas = this.canvasElement.nativeElement;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) return;

    const scale = Math.min(640 / img.width, 640 / img.height, 1);
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));

    context.drawImage(img, 0, 0, canvas.width, canvas.height);

    const frame = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = frame.data;
    const totalPixeles = pixels.length / 4;

    let sumaLuminosidadSuelo = 0;
    let conteoSuelo = 0;
    let pixelesVerdes = 0;

    for (let i = 0; i < pixels.length; i += 4) {
      const r = pixels[i];
      const g = pixels[i + 1];
      const b = pixels[i + 2];

      if (g > r * 1.12 && g > b * 1.12 && g > 45) {
        pixelesVerdes++;
      } else {
        const luminosidad = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        sumaLuminosidadSuelo += luminosidad;
        conteoSuelo++;
      }
    }

    const brilloSuelo = conteoSuelo > 0 ? sumaLuminosidadSuelo / conteoSuelo : 128;
    const humedadCalculada = Math.max(12, Math.min(95, Math.round(100 - (brilloSuelo / 255) * 90)));

    const porcentajeVerde = Number(((pixelesVerdes / totalPixeles) * 100).toFixed(1));
    const tamanoCalculado = Number((12 + porcentajeVerde * 0.45).toFixed(1));

    this.humedad.set(humedadCalculada);
    this.coberturaFoliar.set(porcentajeVerde);
    this.tamanoAproxCm.set(tamanoCalculado);
    this.imagenCargada.set(true);
    this.horaLectura.set(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    this.mensaje.set('');

    if (humedadCalculada < 45) {
      this.recomendacion.set('REGAR');
      this.diagnosticoTexto.set(`Parcela ${this.parcelaSeleccionada()}: Suelo seco detectado. Activar mini bomba de agua (Relé 5V).`);
    } else {
      this.recomendacion.set('NO REGAR');
      this.diagnosticoTexto.set(`Parcela ${this.parcelaSeleccionada()}: Nivel de humedad adecuado. Bomba de agua en espera.`);
    }

    const imagenBase64 = canvas.toDataURL('image/jpeg', 0.8);
    this.guardarEnParcelaYServidor(humedadCalculada, imagenBase64);
  }

  private guardarEnParcelaYServidor(humedad: number, imagenBase64: string) {
    const parcela = this.parcelaSeleccionada();
    const parcelaId = this.parcelaIdSeleccionada();
    const estado = humedad < 45 ? 'SECO' : 'HÚMEDO';

    // 1. Guardar foto vinculada a la parcela
    try {
      const fotosGuardadas = JSON.parse(localStorage.getItem(this.claveFotos) || '{}');
      fotosGuardadas[parcela] = [{
        nombre: this.nombreArchivo(),
        url: imagenBase64,
        humedad,
        tamanoCm: this.tamanoAproxCm(),
        fecha: new Date().toLocaleString()
      }];
      localStorage.setItem(this.claveFotos, JSON.stringify(fotosGuardadas));
      this.cargarFotosDeParcela(parcela);
    } catch {
      this.mensaje.set('⚠️ Memoria llena: elimina algunas fotos guardadas abajo para liberar espacio.');
    }

    // 2. Enviar lectura a Spring Boot (POST /api/humedad)
    this.enviando.set(true);
    this.http.post(this.apiHumedadUrl, {
      parcelaId,
      valor: humedad
    }).subscribe({
      next: () => {
        this.mensaje.set(`✅ Guardado en Parcela ${parcela}: ${estado} (${humedad}%) · Tamaño aprox: ~${this.tamanoAproxCm()} cm.`);
        this.enviando.set(false);
      },
      error: (err) => {
        console.error('Error al guardar en /api/humedad:', err);
        this.mensaje.set(`⚠️ Foto guardada localmente en ${parcela}, pero no se pudo conectar con :8080.`);
        this.enviando.set(false);
      }
    });
  }

  confirmarRiego(regar: boolean) {
    if (!this.imagenCargada()) return;
    const parcela = this.parcelaSeleccionada();
    this.mensaje.set(
      regar
        ? `💧 Orden IoT: Encender mini bomba en Parcela ${parcela} (${this.canalIoTSeleccionado()}).`
        : `🚫 Orden IoT: Mantener bomba apagada en Parcela ${parcela}.`
    );
  }
}