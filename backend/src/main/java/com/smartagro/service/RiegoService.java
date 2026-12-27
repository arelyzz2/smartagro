package com.smartagro.service;

import com.smartagro.dto.RiegoEstadoDto;
import com.smartagro.entity.*;
import com.smartagro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
@RequiredArgsConstructor
public class RiegoService {

    public static final int DURACION_MIN = 12;       // duración de un riego
    public static final double LITROS_POR_MIN = 20;  // caudal por zona
    public static final double UMBRAL_CRITICO = 35;

    private final ParcelaRepository parcelas;
    private final LecturaHumedadRepository lecturas;
    private final AlertaRepository alertas;
    private final RiegoRegistroRepository registros;
    private final ConfiguracionRiegoRepository config;

    // ---------- modo ----------
    public String modo() {
        return config.findById(1L).map(ConfiguracionRiego::getModo).orElse("AUTOMATICO");
    }

    public void cambiarModo(String modo) {
        String m = modo == null ? "" : modo.toUpperCase();
        if (!m.equals("AUTOMATICO") && !m.equals("MANUAL")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Modo inválido: use AUTOMATICO o MANUAL");
        }
        ConfiguracionRiego c = config.findById(1L).orElseGet(ConfiguracionRiego::new);
        c.setModo(m);
        config.save(c);
    }

    // ---------- iniciar / detener ----------
    public void iniciar(Long parcelaId) {
        Parcela p = buscar(parcelaId);
        if (!p.isEnRiego()) {
            p.setEnRiego(true);
            p.setRiegoInicio(LocalDateTime.now());
            parcelas.save(p);
        }
    }

    public void detener(Long parcelaId) {
        Parcela p = buscar(parcelaId);
        if (p.isEnRiego()) finalizar(p, false);
    }

    private void finalizar(Parcela p, boolean completo) {
        LocalDateTime ahora = LocalDateTime.now();
        long minutos = p.getRiegoInicio() == null ? 0 : Duration.between(p.getRiegoInicio(), ahora).toMinutes();
        double litros = Math.max(1, Math.min(minutos, DURACION_MIN)) * LITROS_POR_MIN;
        registros.save(new RiegoRegistro(p.getCodigo(), litros, ahora));

        p.setEnRiego(false);
        p.setRiegoInicio(null);
        if (completo) {
            p.setHumedadActual(Math.min(100, p.getHumedadActual() + 35));
            lecturas.save(new LecturaHumedad(p, p.getHumedadActual(), ahora));
            alertas.save(new Alerta("INFO", "Zona " + p.getCodigo() + ": Riego finalizado",
                    "Humedad actual " + Math.round(p.getHumedadActual()) + "%.", ahora));
        }
        parcelas.save(p);
    }

    // ---------- estado (cierra los riegos que ya cumplieron su tiempo) ----------
    public RiegoEstadoDto estado() {
        LocalDateTime ahora = LocalDateTime.now();
        for (Parcela p : parcelas.findByEnRiegoTrue()) {
            if (p.getRiegoInicio() != null
                    && Duration.between(p.getRiegoInicio(), ahora).toMinutes() >= DURACION_MIN) {
                finalizar(p, true);
            }
        }
        List<Parcela> activas = parcelas.findByEnRiegoTrue();
        if (activas.isEmpty()) {
            return new RiegoEstadoDto(modo(), List.of(), false, 0, 0);
        }
        // el riego más reciente marca el tiempo estimado total
        LocalDateTime masReciente = activas.stream().map(Parcela::getRiegoInicio)
                .filter(java.util.Objects::nonNull).max(LocalDateTime::compareTo).orElse(ahora);
        long seg = Duration.between(masReciente, ahora).getSeconds();
        int progreso = (int) Math.min(100, seg * 100 / (DURACION_MIN * 60L));
        int restantes = (int) Math.max(0, Math.ceil((DURACION_MIN * 60L - seg) / 60.0));
        List<String> zonas = activas.stream().map(Parcela::getCodigo).sorted().toList();
        return new RiegoEstadoDto(modo(), zonas, true, progreso, restantes);
    }

    // ---------- lecturas de sensores ----------
    public Parcela registrarLectura(Long parcelaId, double valor) {
        Parcela p = buscar(parcelaId);
        double anterior = p.getHumedadActual();
        p.setHumedadActual(valor);
        parcelas.save(p);
        lecturas.save(new LecturaHumedad(p, valor, LocalDateTime.now()));

        if (valor < UMBRAL_CRITICO) {
            if (anterior >= UMBRAL_CRITICO) {
                alertas.save(new Alerta("CRITICA", "Zona " + p.getCodigo() + ": Humedad baja",
                        "Se recomienda activar el riego.", LocalDateTime.now()));
            }
            if (!p.isEnRiego()) {
                iniciar(p.getId());
                alertas.save(new Alerta("INFO", "Zona " + p.getCodigo() + ": Riego iniciado por humedad baja",
                        "El sistema activó el riego por humedad baja.", LocalDateTime.now()));
            }
        }
        return p;
    }

    private Parcela buscar(Long id) {
        return parcelas.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parcela no encontrada: " + id));
    }
}
