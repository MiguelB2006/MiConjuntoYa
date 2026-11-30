package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.Visita;
import com.miconjuntoya.miconjuntoya.repository.VisitaRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class VisitaService {

    private final VisitaRepository visitaRepository;

    public VisitaService(VisitaRepository visitaRepository) {
        this.visitaRepository = visitaRepository;
    }

    public List<Visita> listarVisitas() {
        return visitaRepository.findAll();
    }

    public Optional<Visita> obtenerVisitaPorId(Long id) {
        return visitaRepository.findById(id);
    }

    public Visita guardarVisita(Visita visita) {
        return visitaRepository.save(visita);
    }

    public void eliminarVisita(Long id) {
        visitaRepository.deleteById(id);
    }
}