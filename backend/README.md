# SmartAgro – Backend (Spring Boot 3)

Requisitos: JDK 17+ y Maven 3.9+. Puerto: **8080**. El servidor escucha en todas las interfaces (`0.0.0.0`) para aceptar conexiones de la red local; permite el puerto 8080 en el firewall del PC si el ESP32 no puede conectarse.

```bash
mvn spring-boot:run
```

- Por defecto usa **H2** (archivo local `./data/smartagro`), sin instalar nada; carga datos de ejemplo al iniciar.
- Consola H2: http://localhost:8080/h2-console (JDBC `jdbc:h2:file:./data/smartagro`, usuario `sa`, sin clave).
- **PostgreSQL:** crea la base con el ZIP `smartagro-base-de-datos`, edita `src/main/resources/application-postgres.properties` y ejecuta:
  ```bash
  mvn spring-boot:run -Dspring-boot.run.profiles=postgres
  ```
- CORS permitido para `http://localhost:4200` (cámbialo en `app.cors.origin`); `POST /api/humedad` acepta cualquier origen.

## API REST

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/dashboard/resumen` | Tarjetas superiores |
| GET | `/api/parcelas` | Parcelas con `id`, `codigo`, `humedadActual`, `estado` y `enRiego` |
| GET | `/api/riego/estado` | Modo, zonas en riego, progreso |
| PUT | `/api/riego/modo` | `{ "modo": "AUTOMATICO" }` o `"MANUAL"` |
| POST | `/api/riego/parcelas/{id}/iniciar` · `/detener` | Controla el riego |
| GET | `/api/humedad/historial` | Humedad promedio por hora |
| POST | `/api/humedad` | Lectura de sensor, por ejemplo `{ "parcelaId": 1, "valor": 45 }` |
| POST | `/api/humedad/simular` | Lectura aleatoria para todas las parcelas |
| GET | `/api/alertas` · PATCH `/api/alertas/{id}/leida` | Alertas |
| GET/POST | `/api/dron/imagenes` | Imágenes del dron (`tipo` RGB/TERMICA, `archivo`) |

Reglas: humedad < 35% = RIEGO · 35–59% = REVISAR · ≥ 60% = NORMAL. Una lectura < 35% crea una alerta e inicia el riego de esa zona (12 min, 20 L/min por zona), y la respuesta incluye `enRiego`.

## Firmware ESP32

El sketch Arduino IDE está en `firmware/SmartAgroESP32/SmartAgroESP32.ino`. Instala ArduinoJson 7, completa el SSID/clave Wi-Fi de 2.4 GHz y reemplaza `TU_IP_PC` por la IP local del PC. Ajusta `ADC_SECO` y `ADC_HUMEDO` midiendo los sensores en suelo seco y húmedo. Pines: sensores A1/A2 en GPIO 34/35 y relés activos en LOW en GPIO 26/27.

Mantén la salida analógica de cada sensor por debajo de 3.3 V. Alimenta las bombas desde su fuente de 5 V a través de los contactos de los relés; nunca desde los GPIO del ESP32.
