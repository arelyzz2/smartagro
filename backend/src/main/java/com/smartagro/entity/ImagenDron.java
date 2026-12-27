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
public class ImagenDron {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String tipo;        // RGB | TERMICA
    private String nombre;
    private String url;         // /uploads/archivo.jpg
    private LocalDateTime fecha = LocalDateTime.now();
}
