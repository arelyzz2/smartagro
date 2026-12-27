package com.smartagro.repository;

import com.smartagro.entity.LecturaHumedad;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface LecturaHumedadRepository extends JpaRepository<LecturaHumedad, Long> {
    List<LecturaHumedad> findByFechaHoraAfterOrderByFechaHoraAsc(LocalDateTime desde);
}
