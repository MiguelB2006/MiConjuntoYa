package com.miconjuntoya.miconjuntoya.controller;

import com.miconjuntoya.miconjuntoya.model.Visita;
import com.miconjuntoya.miconjuntoya.service.VisitaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/visitas")
public class VisitaController {

    private final VisitaService visitaService;

    public VisitaController(VisitaService visitaService) {
        this.visitaService = visitaService;
    }

    @GetMapping
    public List<Visita> listarVisitas() {
        return visitaService.listarVisitas();
    }

    @GetMapping("/{id}")
    public Optional<Visita> obtenerVisitaPorId(@PathVariable Long id) {
        return visitaService.obtenerVisitaPorId(id);
    }

    @PostMapping
    public Visita guardarVisita(@RequestBody Visita visita) {
        if (visita.getEstado() == null) {
            visita.setEstado("En conjunto");
        }
        if (visita.getVisibleAdmin() == null) {
            visita.setVisibleAdmin(true);
        }
        return visitaService.guardarVisita(visita);
    }

    @PutMapping("/{id}/salida")
    public Visita marcarSalida(@PathVariable Long id) {
        return visitaService.marcarSalida(id);
    }

    @PutMapping("/{id}/ocultar-admin")
    public Visita ocultarParaAdmin(@PathVariable Long id) {
        return visitaService.ocultarParaAdmin(id);
    }

    @DeleteMapping("/{id}")
    public void eliminarVisita(@PathVariable Long id) {
        visitaService.eliminarVisita(id);
    }
}