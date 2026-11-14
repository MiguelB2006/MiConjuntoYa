package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.Comunicado;
import com.miconjuntoya.miconjuntoya.repository.ComunicadoRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ComunicadoService {

    private final ComunicadoRepository comunicadoRepository;

    public ComunicadoService(ComunicadoRepository comunicadoRepository) {
        this.comunicadoRepository = comunicadoRepository;
    }

    public List<Comunicado> listarComunicados() {
        return comunicadoRepository.findAll();
    }

    public Optional<Comunicado> obtenerComunicadoPorId(Long id) {
        return comunicadoRepository.findById(id);
    }

    public Comunicado guardarComunicado(Comunicado comunicado) {
        return comunicadoRepository.save(comunicado);
    }

    public void eliminarComunicado(Long id) {
        comunicadoRepository.deleteById(id);
    }
}