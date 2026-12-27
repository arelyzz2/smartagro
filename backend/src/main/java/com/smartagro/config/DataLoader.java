package com.smartagro.config;

import com.smartagro.entity.*;
import com.smartagro.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/** Carga datos de ejemplo (los de tu diseño) la primera vez que arranca. */
@Component
@RequiredArgsConstructor
public class DataLoader implements CommandLineRunner {

    private final ParcelaRepository parcelas;
    private final LecturaHumedadRepository lecturas;
    private final AlertaRepository alertas;
    private final RiegoRegistroRepository registros;
    private final ConfiguracionRiegoRepository config;

    @Override
    public void run(String... args) {
        if (parcelas.count() > 0) return;

        LocalDateTime ahora = LocalDateTime.now();

        Map<String, double[]> datos = new LinkedHashMap<>();   // codigo -> {area, humedad}
        datos.put("A1", new double[]{0.84, 68});
        datos.put("A2", new double[]{0.84, 35});
        datos.put("A3", new double[]{0.83, 15});
        datos.put("B1", new double[]{0.83, 72});
        datos.put("B2", new double[]{0.83, 18});
        datos.put("B3", new double[]{0.83, 65});

        int[] horasAtras = {8, 6, 4, 2, 0};
        double[] deltas  = {30, 15, -3, -7, 0};

        datos.forEach((codigo, d) -> {
            Parcela p = new Parcela();
            p.setCodigo(codigo);
            p.setAreaHa(d[0]);
            p.setHumedadActual(d[1]);
            if (codigo.equals("A3") || codigo.equals("B2")) {      // zonas regando (como en tu imagen)
                p.setEnRiego(true);
                p.setRiegoInicio(ahora.minusMinutes(4));
            }
            parcelas.save(p);

            for (int i = 0; i < horasAtras.length; i++) {
                double v = Math.max(0, Math.min(100, d[1] + deltas[i]));
                lecturas.save(new LecturaHumedad(p, v, ahora.minusHours(horasAtras[i])));
            }
        });

        alertas.save(new Alerta("CRITICA", "Zona A3: Humedad baja", "Se recomienda activar el riego.", ahora.minusMinutes(10)));
        alertas.save(new Alerta("CRITICA", "Zona B2: Humedad baja", "Se recomienda activar el riego.", ahora.minusMinutes(25)));
        alertas.save(new Alerta("INFO", "Zona B1: Estado normal", "Sin riego requerido.", ahora.minusMinutes(40)));

        registros.save(new RiegoRegistro("A3", 160, ahora.minusMinutes(5)));
        registros.save(new RiegoRegistro("B2", 160, ahora.minusMinutes(5)));

        config.save(new ConfiguracionRiego());
    }
}
