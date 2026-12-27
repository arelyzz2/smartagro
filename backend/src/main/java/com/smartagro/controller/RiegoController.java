package com.smartagro.controller;

import com.smartagro.dto.ModoRequest;
import com.smartagro.dto.RiegoEstadoDto;
import com.smartagro.service.RiegoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/riego")
@RequiredArgsConstructor
public class RiegoController {

    private final RiegoService riego;

    @GetMapping("/estado")
    public RiegoEstadoDto estado() {
        return riego.estado();
    }

    @PutMapping("/modo")
    public RiegoEstadoDto modo(@Valid @RequestBody ModoRequest req) {
        riego.cambiarModo(req.modo());
        return riego.estado();
    }

    @PostMapping("/parcelas/{id}/iniciar")
    public RiegoEstadoDto iniciar(@PathVariable Long id) {
        riego.iniciar(id);
        return riego.estado();
    }

    @PostMapping("/parcelas/{id}/detener")
    public RiegoEstadoDto detener(@PathVariable Long id) {
        riego.detener(id);
        return riego.estado();
    }
}
