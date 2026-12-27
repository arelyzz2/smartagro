package com.smartagro.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
public class Parcela {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String codigo;          // A1, A2, A3, B1, B2, B3

    private double areaHa;
    private double humedadActual;   // %
    private boolean enRiego;
    private LocalDateTime riegoInicio;

    /** NORMAL (>= 60), REVISAR (35-59), RIEGO (< 35) */
    @Transient
    public String getEstado() {
        if (humedadActual < 35) return "RIEGO";
        if (humedadActual < 60) return "REVISAR";
        return "NORMAL";
    }
}
