package com.smartagro.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

public record LecturaRequest(@NotNull Long parcelaId,
                             @DecimalMin("0") @DecimalMax("100") double valor) {}
