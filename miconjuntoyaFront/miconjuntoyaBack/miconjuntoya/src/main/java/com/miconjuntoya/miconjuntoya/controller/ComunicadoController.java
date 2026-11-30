package com.miconjuntoya.miconjuntoya.controller;

import com.miconjuntoya.miconjuntoya.model.Comunicado;
import com.miconjuntoya.miconjuntoya.service.ComunicadoService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/comunicados")
public class ComunicadoController {

    private final ComunicadoService comunicadoService;

    public ComunicadoController(ComunicadoService comunicadoService) {
        this.comunicadoService = comunicadoService;
    }

    @GetMapping
    public List<Comunicado> listarComunicados() {
        return comunicadoService.listarComunicados();
    }

    @GetMapping("/{id}")
    public Optional<Comunicado> obtenerComunicadoPorId(@PathVariable Long id) {
        return comunicadoService.obtenerComunicadoPorId(id);
    }

    @PostMapping
    public Comunicado guardarComunicado(@RequestBody Comunicado comunicado) {
        return comunicadoService.guardarComunicado(comunicado);
    }

    @DeleteMapping("/{id}")
    public void eliminarComunicado(@PathVariable Long id) {
        comunicadoService.eliminarComunicado(id);
    }
}