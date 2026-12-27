package com.smartagro.controller;

import com.smartagro.entity.ImagenDron;
import com.smartagro.repository.ImagenDronRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/dron")
@RequiredArgsConstructor
public class DronController {

    private final ImagenDronRepository imagenes;

    @Value("${app.uploads.dir}")
    private String uploadsDir;

    @GetMapping("/imagenes")
    public List<ImagenDron> listar() {
        return imagenes.findTop20ByOrderByFechaDesc();
    }

    @PostMapping("/imagenes")
    public ImagenDron subir(@RequestParam String tipo, @RequestParam("archivo") MultipartFile archivo) throws IOException {
        String t = tipo.toUpperCase();
        if (!t.equals("RGB") && !t.equals("TERMICA")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tipo inválido: use RGB o TERMICA");
        }
        String contentType = archivo.getContentType();
        if (archivo.isEmpty() || contentType == null || !contentType.startsWith("image/")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El archivo debe ser una imagen");
        }

        String original = archivo.getOriginalFilename() == null ? "imagen" : archivo.getOriginalFilename();
        String ext = original.contains(".") ? original.substring(original.lastIndexOf('.')).replaceAll("[^A-Za-z0-9.]", "") : "";
        String nombreArchivo = UUID.randomUUID() + ext;

        Path carpeta = Path.of(uploadsDir).toAbsolutePath();
        Files.createDirectories(carpeta);
        archivo.transferTo(carpeta.resolve(nombreArchivo));

        ImagenDron img = new ImagenDron();
        img.setTipo(t);
        img.setNombre(original);
        img.setUrl("/uploads/" + nombreArchivo);
        return imagenes.save(img);
    }
}
