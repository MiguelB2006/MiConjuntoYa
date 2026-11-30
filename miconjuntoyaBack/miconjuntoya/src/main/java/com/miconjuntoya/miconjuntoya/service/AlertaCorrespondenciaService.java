package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.AlertaCorrespondencia;
import com.miconjuntoya.miconjuntoya.repository.AlertaCorrespondenciaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AlertaCorrespondenciaService {

    private final AlertaCorrespondenciaRepository alertaCorrespondenciaRepository;

    public AlertaCorrespondenciaService(AlertaCorrespondenciaRepository alertaCorrespondenciaRepository) {
        this.alertaCorrespondenciaRepository = alertaCorrespondenciaRepository;
    }

    public List<AlertaCorrespondencia> listarAlertas() {
        return alertaCorrespondenciaRepository.findAll();
    }

    public Optional<AlertaCorrespondencia> obtenerAlertaPorId(Long id) {
        return alertaCorrespondenciaRepository.findById(id);
    }

    public AlertaCorrespondencia guardarAlerta(AlertaCorrespondencia alerta) {
        if (alerta.getLeida() == null) {
            alerta.setLeida(false);
        }
        return alertaCorrespondenciaRepository.save(alerta);
    }

    public AlertaCorrespondencia marcarComoEntregada(Long id) {
        AlertaCorrespondencia alerta = alertaCorrespondenciaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alerta no encontrada con id: " + id));
        alerta.setLeida(true);
        return alertaCorrespondenciaRepository.save(alerta);
    }

    public void eliminarAlerta(Long id) {
        alertaCorrespondenciaRepository.deleteById(id);
    }
}