package com.smartagro.repository;

import com.smartagro.entity.Alerta;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AlertaRepository extends JpaRepository<Alerta, Long> {
    List<Alerta> findTop50ByOrderByFechaDesc();
    long countByLeidaFalse();
}
