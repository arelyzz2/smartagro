package com.smartagro.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "lectura_camara")
@Getter
@Setter
@NoArgsConstructor
public class LecturaCamara {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 32)
    private String sensor;

    @Column(nullable = false)
    private double humedad;

    @Column(nullable = false, length = 16)
    private String estado;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String imagenBase64;

    public LecturaCamara(String sensor, double humedad, String estado, String imagenBase64) {
        this.sensor = sensor;
        this.humedad = humedad;
        this.estado = estado;
        this.imagenBase64 = imagenBase64;
    }
}
