package com.smartagro.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Fila única (id = 1) con el modo de funcionamiento del riego. */
@Entity
@Getter
@Setter
@NoArgsConstructor
public class ConfiguracionRiego {

    @Id
    private Long id = 1L;

    private String modo = "AUTOMATICO";   // AUTOMATICO | MANUAL
}
