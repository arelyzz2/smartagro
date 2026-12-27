package com.smartagro.dto;

public record ResumenDto(double superficieTotal, double humedadPromedio, long zonasCriticas,
                         double aguaUtilizadaLitros, long alertasNoLeidas) {}
