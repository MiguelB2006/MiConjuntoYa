package com.miconjuntoya.miconjuntoya.controller;

import com.miconjuntoya.miconjuntoya.model.AlertaCorrespondencia;
import com.miconjuntoya.miconjuntoya.service.AlertaCorrespondenciaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/alertas")
@CrossOrigin(origins = "*")
public class AlertaCorrespondenciaController {

    private final AlertaCorrespondenciaService alertaCorrespondenciaService;

    public AlertaCorrespondenciaController(AlertaCorrespondenciaService alertaCorrespondenciaService) {
        this.alertaCorrespondenciaService = alertaCorrespondenciaService;
    }

    @GetMapping
    public List<AlertaCorrespondencia> listarAlertas() {
        return alertaCorrespondenciaService.listarAlertas();
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlertaCorrespondencia> obtenerAlertaPorId(@PathVariable Long id) {
        return alertaCorrespondenciaService.obtenerAlertaPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public AlertaCorrespondencia guardarAlerta(@RequestBody AlertaCorrespondencia alerta) {
        return alertaCorrespondenciaService.guardarAlerta(alerta);
    }

    @PatchMapping("/{id}/entregar")
    public AlertaCorrespondencia marcarComoEntregada(@PathVariable Long id) {
        return alertaCorrespondenciaService.marcarComoEntregada(id);
    }

    @DeleteMapping("/{id}")
    public void eliminarAlerta(@PathVariable Long id) {
        alertaCorrespondenciaService.eliminarAlerta(id);
    }
}