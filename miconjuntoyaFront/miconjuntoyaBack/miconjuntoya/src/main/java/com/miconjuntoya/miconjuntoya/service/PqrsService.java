package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.Pqrs;
import com.miconjuntoya.miconjuntoya.repository.PqrsRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PqrsService {

    private final PqrsRepository pqrsRepository;

    public PqrsService(PqrsRepository pqrsRepository) {
        this.pqrsRepository = pqrsRepository;
    }

    public List<Pqrs> listarPqrs() {
        return pqrsRepository.findAll();
    }

    public Optional<Pqrs> obtenerPqrsPorId(Long id) {
        return pqrsRepository.findById(id);
    }

    public Pqrs guardarPqrs(Pqrs pqrs) {
        return pqrsRepository.save(pqrs);
    }

    public void eliminarPqrs(Long id) {
        pqrsRepository.deleteById(id);
    }
}