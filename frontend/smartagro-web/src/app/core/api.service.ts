import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Alerta, ImagenDron, LecturaCamara, ModoRiego, Parcela, PuntoHumedad, Resumen, RiegoEstado } from './models';

export const API_HOST = '';
const API = `${API_HOST}/api`;

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  resumen()   { return this.http.get<Resumen>(`${API}/dashboard/resumen`); }
  parcelas()  { return this.http.get<Parcela[]>(`${API}/parcelas`); }

  riegoEstado()                 { return this.http.get<RiegoEstado>(`${API}/riego/estado`); }
  cambiarModo(modo: ModoRiego)  { return this.http.put<RiegoEstado>(`${API}/riego/modo`, { modo }); }
  iniciarRiego(id: number)      { return this.http.post<RiegoEstado>(`${API}/riego/parcelas/${id}/iniciar`, {}); }
  detenerRiego(id: number)      { return this.http.post<RiegoEstado>(`${API}/riego/parcelas/${id}/detener`, {}); }

  historial()                   { return this.http.get<PuntoHumedad[]>(`${API}/humedad/historial`); }
  enviarLectura(parcelaId: number, valor: number) {
    return this.http.post<Parcela>(`${API}/humedad`, { parcelaId, valor });
  }
  simularLecturas()             { return this.http.post<Parcela[]>(`${API}/humedad/simular`, {}); }

  alertas()                     { return this.http.get<Alerta[]>(`${API}/alertas`); }
  marcarLeida(id: number)       { return this.http.patch<Alerta>(`${API}/alertas/${id}/leida`, {}); }

  imagenesDron()                { return this.http.get<ImagenDron[]>(`${API}/dron/imagenes`); }
  subirImagen(tipo: string, archivo: File) {
    const fd = new FormData();
    fd.append('tipo', tipo);
    fd.append('archivo', archivo);
    return this.http.post<ImagenDron>(`${API}/dron/imagenes`, fd);
  }

  ultimaLecturaCamara() { return this.http.get<LecturaCamara>(`${API}/lecturas/ultima`); }
  enviarLecturaCamara(lectura: LecturaCamara) { return this.http.post<LecturaCamara>(`${API}/lecturas`, lectura); }

  // --- Autenticación ---
  registrar(datos: { nombre: string; correo: string; password: string }) {
    return this.http.post(`${API}/auth/registro`, datos);
  }

  login(datos: { correo: string; password: string }) {
    return this.http.post(`${API}/auth/login`, datos);
  }
}