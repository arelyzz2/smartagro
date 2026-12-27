#include <ArduinoJson.h>
#include <HTTPClient.h>
#include <WiFi.h>

// Completa estos datos antes de cargar el firmware.
const char *WIFI_SSID = "";
const char *WIFI_PASSWORD = "";
const char *API_BASE_URL = "http://TU_IP_PC:8080";

constexpr uint8_t SENSOR_A1_PIN = 34;
constexpr uint8_t SENSOR_A2_PIN = 35;
constexpr uint8_t BOMBA_A1_RELAY_PIN = 26;
constexpr uint8_t BOMBA_A2_RELAY_PIN = 27;
constexpr unsigned long INTERVALO_LECTURA_MS = 4000;
constexpr double UMBRAL_RIEGO = 35.0;

// Calibra cada sensor con sus valores ADC medidos en tierra seca y saturada.
// En sensores capacitivos habituales, el valor ADC suele bajar al aumentar la humedad.
constexpr int ADC_SECO = 3200;
constexpr int ADC_HUMEDO = 1400;

unsigned long siguienteLectura = 0;

int leerHumedadPorcentaje(uint8_t pin) {
  const int adc = analogRead(pin);
  const long porcentaje = map(adc, ADC_SECO, ADC_HUMEDO, 0, 100);
  return constrain(static_cast<int>(porcentaje), 0, 100);
}

bool enviarLectura(uint8_t parcelaId, int humedad) {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  const String url = String(API_BASE_URL) + "/api/humedad";
  http.setTimeout(1200);
  if (!http.begin(url)) return false;

  http.addHeader("Content-Type", "application/json");
  const String cuerpo = "{\"parcelaId\":" + String(parcelaId) +
                        ",\"valor\":" + String(humedad) + "}";
  const int codigo = http.POST(cuerpo);
  const String respuesta = codigo > 0 ? http.getString() : "";
  http.end();

  if (codigo < 200 || codigo >= 300) {
    Serial.printf("POST parcela %u falló: HTTP %d %s\n", parcelaId, codigo, respuesta.c_str());
    return false;
  }
  Serial.printf("POST parcela %u: %d%%\n", parcelaId, humedad);
  return true;
}

bool consultarEstadoRiego(bool &riegoA1, bool &riegoA2) {
  if (WiFi.status() != WL_CONNECTED) return false;

  HTTPClient http;
  const String url = String(API_BASE_URL) + "/api/parcelas";
  http.setTimeout(1200);
  if (!http.begin(url)) return false;

  const int codigo = http.GET();
  if (codigo != HTTP_CODE_OK) {
    Serial.printf("GET /api/parcelas falló: HTTP %d\n", codigo);
    http.end();
    return false;
  }

  JsonDocument parcelas;
  const DeserializationError error = deserializeJson(parcelas, http.getString());
  http.end();
  if (error) {
    Serial.printf("JSON de parcelas inválido: %s\n", error.c_str());
    return false;
  }

  bool encontroA1 = false;
  bool encontroA2 = false;
  for (JsonObject parcela : parcelas.as<JsonArray>()) {
    const int id = parcela["id"] | 0;
    const bool enRiego = parcela["enRiego"] | false;
    if (id == 1) {
      riegoA1 = enRiego;
      encontroA1 = true;
    } else if (id == 2) {
      riegoA2 = enRiego;
      encontroA2 = true;
    }
  }
  return encontroA1 && encontroA2;
}

void actualizarRele(uint8_t pin, bool encender) {
  // Los módulos indicados son activos en LOW.
  digitalWrite(pin, encender ? LOW : HIGH);
}

void conectarWiFi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Conectando al Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.printf("\nConectado. IP del ESP32: %s\n", WiFi.localIP().toString().c_str());
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  analogSetPinAttenuation(SENSOR_A1_PIN, ADC_11db);
  analogSetPinAttenuation(SENSOR_A2_PIN, ADC_11db);

  // Mantén las salidas analógicas de los sensores dentro del rango de 0-3.3 V del ESP32.
  // Alimenta las bombas desde su fuente de 5 V a través de los contactos del relé, nunca desde un GPIO.
  digitalWrite(BOMBA_A1_RELAY_PIN, HIGH);
  digitalWrite(BOMBA_A2_RELAY_PIN, HIGH);
  pinMode(BOMBA_A1_RELAY_PIN, OUTPUT);
  pinMode(BOMBA_A2_RELAY_PIN, OUTPUT);

  conectarWiFi();
  siguienteLectura = millis();
}

void loop() {
  if (WiFi.status() != WL_CONNECTED) {
    actualizarRele(BOMBA_A1_RELAY_PIN, false);
    actualizarRele(BOMBA_A2_RELAY_PIN, false);
    conectarWiFi();
  }

  if (static_cast<long>(millis() - siguienteLectura) < 0) return;
  siguienteLectura = millis() + INTERVALO_LECTURA_MS;

  const int humedadA1 = leerHumedadPorcentaje(SENSOR_A1_PIN);
  const int humedadA2 = leerHumedadPorcentaje(SENSOR_A2_PIN);
  enviarLectura(1, humedadA1);
  enviarLectura(2, humedadA2);

  bool riegoA1 = false;
  bool riegoA2 = false;
  const bool estadoServidorDisponible = consultarEstadoRiego(riegoA1, riegoA2);
  const bool bombaA1 = (estadoServidorDisponible && riegoA1) || humedadA1 < UMBRAL_RIEGO;
  const bool bombaA2 = (estadoServidorDisponible && riegoA2) || humedadA2 < UMBRAL_RIEGO;

  actualizarRele(BOMBA_A1_RELAY_PIN, bombaA1);
  actualizarRele(BOMBA_A2_RELAY_PIN, bombaA2);
  Serial.printf("Bombas A1/A2: %s / %s\n", bombaA1 ? "ON" : "OFF", bombaA2 ? "ON" : "OFF");
}
