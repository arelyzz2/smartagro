package com.smartagro.dto;

import jakarta.validation.constraints.NotBlank;

public record ModoRequest(@NotBlank String modo) {}
