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
        return alertaCorrespondenciaRepository.save(alerta);
    }

    public void eliminarAlerta(Long id) {
        alertaCorrespondenciaRepository.deleteById(id);
    }
}