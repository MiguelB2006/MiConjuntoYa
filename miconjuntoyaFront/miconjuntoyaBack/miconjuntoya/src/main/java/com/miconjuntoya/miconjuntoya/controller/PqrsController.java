package com.miconjuntoya.miconjuntoya.controller;

import com.miconjuntoya.miconjuntoya.model.Pqrs;
import com.miconjuntoya.miconjuntoya.service.PqrsService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/pqrs")
public class PqrsController {

    private final PqrsService pqrsService;

    public PqrsController(PqrsService pqrsService) {
        this.pqrsService = pqrsService;
    }

    @GetMapping
    public List<Pqrs> listarPqrs() {
        return pqrsService.listarPqrs();
    }

    @GetMapping("/{id}")
    public Optional<Pqrs> obtenerPqrsPorId(@PathVariable Long id) {
        return pqrsService.obtenerPqrsPorId(id);
    }

    @PostMapping
    public Pqrs guardarPqrs(@RequestBody Pqrs pqrs) {
        if (pqrs.getEstado() == null) {
            pqrs.setEstado("Pendiente");
        }
        return pqrsService.guardarPqrs(pqrs);
    }

    @DeleteMapping("/{id}")
    public void eliminarPqrs(@PathVariable Long id) {
        pqrsService.eliminarPqrs(id);
    }
}