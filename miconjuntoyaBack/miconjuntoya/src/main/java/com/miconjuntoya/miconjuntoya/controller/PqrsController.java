package com.miconjuntoya.miconjuntoya.controller;

import com.miconjuntoya.miconjuntoya.model.Pqrs;
import com.miconjuntoya.miconjuntoya.service.PqrsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pqrs")
@CrossOrigin(origins = "http://localhost:5173")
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
    public ResponseEntity<Pqrs> obtenerPqrsPorId(@PathVariable Long id) {
        return pqrsService.obtenerPqrsPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Pqrs crearPqrs(@RequestBody Pqrs pqrs) {
        return pqrsService.guardarPqrs(pqrs);
    }

    @PutMapping("/{id}")
    public Pqrs atenderPqrs(@PathVariable Long id, @RequestBody Pqrs pqrs) {
        return pqrsService.atenderPqrs(id, pqrs);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarPqrs(@PathVariable Long id) {
        pqrsService.eliminarPqrs(id);
        return ResponseEntity.noContent().build();
    }
}