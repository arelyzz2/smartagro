package com.smartagro.controller;

import com.smartagro.entity.Alerta;
import com.smartagro.repository.AlertaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/alertas")
@RequiredArgsConstructor
public class AlertaController {

    private final AlertaRepository alertas;

    @GetMapping
    public List<Alerta> listar() {
        return alertas.findTop50ByOrderByFechaDesc();
    }

    @PatchMapping("/{id}/leida")
    public Alerta marcarLeida(@PathVariable Long id) {
        Alerta a = alertas.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Alerta no encontrada"));
        a.setLeida(true);
        return alertas.save(a);
    }
}
