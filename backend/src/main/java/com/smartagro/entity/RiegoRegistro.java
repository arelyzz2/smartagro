package com.smartagro.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/** Cada riego terminado deja un registro con los litros usados. */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class RiegoRegistro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String parcelaCodigo;
    private double litros;
    private LocalDateTime fecha = LocalDateTime.now();

    public RiegoRegistro(String parcelaCodigo, double litros, LocalDateTime fecha) {
        this.parcelaCodigo = parcelaCodigo;
        this.litros = litros;
        this.fecha = fecha;
    }
}
