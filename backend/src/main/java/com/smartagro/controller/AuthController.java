package com.smartagro.controller;

import com.smartagro.entity.Usuario;
import com.smartagro.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")

public class AuthController {

    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
    private final UsuarioRepository usuarioRepository;

    public AuthController(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@RequestBody Usuario usuario) {
        if (usuario.getCorreo() == null || usuario.getCorreo().isBlank() ||
            usuario.getNombre() == null || usuario.getNombre().isBlank() ||
            usuario.getPassword() == null || usuario.getPassword().isBlank() ||
            usuario.getPassword().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72)
            return ResponseEntity.badRequest().body(Map.of("mensaje", "Datos inválidos o contraseña mayor a 72 bytes"));
        usuario.setId(null);
        usuario.setPassword(encoder.encode(usuario.getPassword()));
        if (usuarioRepository.existsByCorreo(usuario.getCorreo())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("mensaje", "El correo ya está registrado"));
        }
        usuario.setRol("USER");
        Usuario guardado = usuarioRepository.save(usuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciales) {
        String correo = credenciales.get("correo");
        String password = credenciales.get("password");

        Optional<Usuario> opt = usuarioRepository.findByCorreo(correo);
        if (opt.isPresent() && password != null && password.getBytes(java.nio.charset.StandardCharsets.UTF_8).length <= 72 && encoder.matches(password, opt.get().getPassword())) {
            Usuario u = opt.get();
            return ResponseEntity.ok(Map.of(
                    "id", u.getId(),
                    "nombre", u.getNombre(),
                    "correo", u.getCorreo(),
                    "rol", u.getRol()
            ));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("mensaje", "Correo o contraseña incorrectos"));
    }
}