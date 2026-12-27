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
public class LecturaHumedad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    private Parcela parcela;

    private double valor;
    private LocalDateTime fechaHora = LocalDateTime.now();

    public LecturaHumedad(Parcela parcela, double valor, LocalDateTime fechaHora) {
        this.parcela = parcela;
        this.valor = valor;
        this.fechaHora = fechaHora;
    }
}
