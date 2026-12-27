export type EstadoParcela = 'RIEGO' | 'REVISAR' | 'NORMAL';
export type ModoRiego = 'AUTOMATICO' | 'MANUAL';

export interface Parcela {
  id: number;
  codigo: string;
  areaHa: number;
  humedadActual: number;
  enRiego: boolean;
  estado: EstadoParcela;
}

export interface Resumen {
  superficieTotal: number;
  humedadPromedio: number;
  zonasCriticas: number;
  aguaUtilizadaLitros: number;
  alertasNoLeidas: number;
}

export interface RiegoEstado {
  modo: ModoRiego;
  zonasEnRiego: string[];
  activo: boolean;
  progreso: number;
  minutosRestantes: number;
}

export interface Alerta {
  id: number;
  tipo: 'CRITICA' | 'INFO';
  titulo: string;
  mensaje: string;
  fecha: string;
  leida: boolean;
}

export interface PuntoHumedad {
  hora: string;
  valor: number;
}

export interface ImagenDron {
  id: number;
  tipo: 'RGB' | 'TERMICA';
  url: string | null;
  nombre: string;
  fecha: string;
}

export interface LecturaCamara {
  sensor: 'CAMARA_IR_MOVIL';
  humedad: number;
  estado: string;
  imagenBase64: string;
}
