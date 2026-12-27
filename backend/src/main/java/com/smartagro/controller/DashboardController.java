package com.smartagro.controller;

import com.smartagro.dto.ResumenDto;
import com.smartagro.entity.Parcela;
import com.smartagro.repository.AlertaRepository;
import com.smartagro.repository.ParcelaRepository;
import com.smartagro.repository.RiegoRegistroRepository;
import com.smartagro.service.RiegoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DashboardController {

    private final ParcelaRepository parcelas;
    private final RiegoRegistroRepository registros;
    private final AlertaRepository alertas;
    private final RiegoService riego;

    @GetMapping("/dashboard/resumen")
    public ResumenDto resumen() {
        riego.estado();   // cierra riegos vencidos antes de calcular
        return new ResumenDto(
                parcelas.sumArea(),
                parcelas.avgHumedad(),
                parcelas.countByHumedadActualLessThan(RiegoService.UMBRAL_CRITICO),
                registros.litrosDesde(LocalDate.now().atStartOfDay()),
                alertas.countByLeidaFalse());
    }

    @GetMapping("/parcelas")
    public List<Parcela> parcelas() {
        riego.estado();   // cierra riegos vencidos para que el estado IoT no quede obsoleto
        return parcelas.findAllByOrderByCodigoAsc();
    }
}
