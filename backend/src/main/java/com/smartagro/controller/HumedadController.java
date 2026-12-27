package com.smartagro.controller;

import com.smartagro.dto.LecturaRequest;
import com.smartagro.dto.PuntoHumedadDto;
import com.smartagro.entity.LecturaHumedad;
import com.smartagro.entity.Parcela;
import com.smartagro.repository.LecturaHumedadRepository;
import com.smartagro.repository.ParcelaRepository;
import com.smartagro.service.RiegoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/humedad")
@RequiredArgsConstructor
public class HumedadController {

    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    private final LecturaHumedadRepository lecturas;
    private final ParcelaRepository parcelas;
    private final RiegoService riego;

    /** Humedad promedio por hora (últimos 12 puntos de la última semana). */
    @GetMapping("/historial")
    public List<PuntoHumedadDto> historial() {
        TreeMap<LocalDateTime, Double> porHora = lecturas
                .findByFechaHoraAfterOrderByFechaHoraAsc(LocalDateTime.now().minusDays(7))
                .stream()
                .collect(Collectors.groupingBy(
                        l -> l.getFechaHora().truncatedTo(ChronoUnit.HOURS),
                        TreeMap::new,
                        Collectors.averagingDouble(LecturaHumedad::getValor)));

        List<PuntoHumedadDto> puntos = new ArrayList<>();
        for (Map.Entry<LocalDateTime, Double> e : porHora.entrySet()) {
            puntos.add(new PuntoHumedadDto(e.getKey().format(HORA), Math.round(e.getValue() * 10) / 10.0));
        }
        int desde = Math.max(0, puntos.size() - 12);
        return puntos.subList(desde, puntos.size());
    }

    /** Un sensor (o el emulador) envía una lectura. */
    @PostMapping
    public Parcela lectura(@Valid @RequestBody LecturaRequest req) {
        System.out.println("Lectura IoT recibida: parcelaId=" + req.parcelaId() + ", valor=" + req.valor() + "%");
        return riego.registrarLectura(req.parcelaId(), req.valor());
    }

    /** Genera una lectura aleatoria para cada parcela (útil para demos). */
    @PostMapping("/simular")
    public List<Parcela> simular() {
        ThreadLocalRandom r = ThreadLocalRandom.current();
        for (Parcela p : parcelas.findAllByOrderByCodigoAsc()) {
            double nuevo = Math.max(5, Math.min(95, p.getHumedadActual() + r.nextDouble(-8, 5)));
            riego.registrarLectura(p.getId(), Math.round(nuevo * 10) / 10.0);
        }
        return parcelas.findAllByOrderByCodigoAsc();
    }
}
