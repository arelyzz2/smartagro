package com.smartagro.repository;

import com.smartagro.entity.Parcela;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface ParcelaRepository extends JpaRepository<Parcela, Long> {

    @Query("select coalesce(sum(p.areaHa), 0.0) from Parcela p")
    double sumArea();

    @Query("select coalesce(avg(p.humedadActual), 0.0) from Parcela p")
    double avgHumedad();

    long countByHumedadActualLessThan(double valor);

    List<Parcela> findAllByOrderByCodigoAsc();

    List<Parcela> findByEnRiegoTrue();
}
