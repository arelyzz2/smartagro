package com.smartagro.repository;

import com.smartagro.entity.ImagenDron;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ImagenDronRepository extends JpaRepository<ImagenDron, Long> {
    List<ImagenDron> findTop20ByOrderByFechaDesc();
}
