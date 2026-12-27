package com.smartagro.repository;

import com.smartagro.entity.RiegoRegistro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

public interface RiegoRegistroRepository extends JpaRepository<RiegoRegistro, Long> {

    @Query("select coalesce(sum(r.litros), 0.0) from RiegoRegistro r where r.fecha >= :desde")
    double litrosDesde(@Param("desde") LocalDateTime desde);
}
