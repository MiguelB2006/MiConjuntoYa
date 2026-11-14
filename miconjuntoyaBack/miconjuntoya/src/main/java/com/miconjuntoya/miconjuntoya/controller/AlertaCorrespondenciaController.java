package com.miconjuntoya.miconjuntoya.controller;

import com.miconjuntoya.miconjuntoya.model.AlertaCorrespondencia;
import com.miconjuntoya.miconjuntoya.service.AlertaCorrespondenciaService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/alertas")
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
    public Optional<AlertaCorrespondencia> obtenerAlertaPorId(@PathVariable Long id) {
        return alertaCorrespondenciaService.obtenerAlertaPorId(id);
    }

    @PostMapping
    public AlertaCorrespondencia guardarAlerta(@RequestBody AlertaCorrespondencia alerta) {
        if (alerta.getLeida() == null) {
            alerta.setLeida(false);
        }
        return alertaCorrespondenciaService.guardarAlerta(alerta);
    }

    @DeleteMapping("/{id}")
    public void eliminarAlerta(@PathVariable Long id) {
        alertaCorrespondenciaService.eliminarAlerta(id);
    }
}