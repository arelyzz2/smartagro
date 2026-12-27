import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { API_HOST, ApiService } from './api.service';
import { LecturaCamara } from './models';

describe('ApiService camera readings', () => {
  let api: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiService, provideHttpClient(), provideHttpClientTesting()]
    });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gets the latest camera reading', () => {
    const lectura: LecturaCamara = {
      sensor: 'CAMARA_IR_MOVIL',
      humedad: 58,
      estado: 'MOJADO',
      imagenBase64: 'data:image/jpeg;base64,abc'
    };

    api.ultimaLecturaCamara().subscribe(resultado => expect(resultado).toEqual(lectura));

    const request = http.expectOne(`${API_HOST}/api/lecturas/ultima`);
    expect(request.request.method).toBe('GET');
    request.flush(lectura);
  });

  it('posts the camera reading with the requested payload', () => {
    const lectura: LecturaCamara = {
      sensor: 'CAMARA_IR_MOVIL',
      humedad: 32,
      estado: 'SECO',
      imagenBase64: 'data:image/jpeg;base64,abc'
    };

    api.enviarLecturaCamara(lectura).subscribe();

    const request = http.expectOne(`${API_HOST}/api/lecturas`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(lectura);
    request.flush(lectura);
  });
});

describe('API host configuration', () => {
  it('uses a relative API base URL', () => {
    expect(API_HOST).toBe('');
  });
});

describe('ApiService registration', () => {
  let api: ApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApiService, provideHttpClient(), provideHttpClientTesting()]
    });
    api = TestBed.inject(ApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('posts registration data to the registration endpoint', () => {
    const datos = {
      nombre: 'Admin SmartAgro',
      correo: 'admin@smartagro.com',
      password: 'password-segura'
    };

    api.registrar(datos).subscribe();

    const request = http.expectOne(`${API_HOST}/api/auth/registro`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(datos);
    request.flush({ nombre: datos.nombre, correo: datos.correo });
  });
});
