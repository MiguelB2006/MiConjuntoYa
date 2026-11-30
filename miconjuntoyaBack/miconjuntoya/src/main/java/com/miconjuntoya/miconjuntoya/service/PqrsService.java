package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.Pqrs;
import com.miconjuntoya.miconjuntoya.model.Usuario;
import com.miconjuntoya.miconjuntoya.repository.PqrsRepository;
import com.miconjuntoya.miconjuntoya.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PqrsService {

    private final PqrsRepository pqrsRepository;
    private final UsuarioRepository usuarioRepository;

    public PqrsService(PqrsRepository pqrsRepository, UsuarioRepository usuarioRepository) {
        this.pqrsRepository = pqrsRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<Pqrs> listarPqrs() {
        return pqrsRepository.findAll();
    }

    public Optional<Pqrs> obtenerPqrsPorId(Long id) {
        return pqrsRepository.findById(id);
    }

    public Pqrs guardarPqrs(Pqrs pqrs) {
        if (pqrs.getUsuario() != null && pqrs.getUsuario().getId() != null) {
            Usuario residente = usuarioRepository.findById(pqrs.getUsuario().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Usuario no encontrado con id: " + pqrs.getUsuario().getId()));
            pqrs.setUsuario(residente);
        }
        if (pqrs.getEstado() == null || pqrs.getEstado().trim().isEmpty()) {
            pqrs.setEstado("Pendiente");
        }
        return pqrsRepository.save(pqrs);
    }

    public Pqrs atenderPqrs(Long id, Pqrs datosActualizados) {
        Pqrs existente = pqrsRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("PQRS no encontrada con id: " + id));

        if (datosActualizados.getEstado() != null && !datosActualizados.getEstado().trim().isEmpty()) {
            existente.setEstado(datosActualizados.getEstado());
        }
        if (datosActualizados.getAsunto() != null && !datosActualizados.getAsunto().trim().isEmpty()) {
            existente.setAsunto(datosActualizados.getAsunto());
        }
        if (datosActualizados.getDescripcion() != null && !datosActualizados.getDescripcion().trim().isEmpty()) {
            existente.setDescripcion(datosActualizados.getDescripcion());
        }
        if (datosActualizados.getTipo() != null && !datosActualizados.getTipo().trim().isEmpty()) {
            existente.setTipo(datosActualizados.getTipo());
        }

        return pqrsRepository.save(existente);
    }

    public void eliminarPqrs(Long id) {
        pqrsRepository.deleteById(id);
    }
}