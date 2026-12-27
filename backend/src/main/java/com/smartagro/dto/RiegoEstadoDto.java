package com.smartagro.dto;

import java.util.List;

public record RiegoEstadoDto(String modo, List<String> zonasEnRiego, boolean activo,
                             int progreso, int minutosRestantes) {}
