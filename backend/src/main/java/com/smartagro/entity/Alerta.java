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
public class Alerta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tipo;        // CRITICA | INFO
    private String titulo;      // "Zona A3: Humedad baja"
    private String mensaje;
    private LocalDateTime fecha = LocalDateTime.now();
    private boolean leida;

    public Alerta(String tipo, String titulo, String mensaje, LocalDateTime fecha) {
        this.tipo = tipo;
        this.titulo = titulo;
        this.mensaje = mensaje;
        this.fecha = fecha;
    }
}
