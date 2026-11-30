package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.Usuario;
import com.miconjuntoya.miconjuntoya.model.Visita;
import com.miconjuntoya.miconjuntoya.repository.UsuarioRepository;
import com.miconjuntoya.miconjuntoya.repository.VisitaRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class VisitaService {

    private final VisitaRepository visitaRepository;
    private final UsuarioRepository usuarioRepository;

    public VisitaService(VisitaRepository visitaRepository, UsuarioRepository usuarioRepository) {
        this.visitaRepository = visitaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public List<Visita> listarVisitas() {
        return visitaRepository.findAll();
    }

    public Optional<Visita> obtenerVisitaPorId(Long id) {
        return visitaRepository.findById(id);
    }

    public Visita guardarVisita(Visita visita) {
        if (visita.getUsuario() != null && visita.getUsuario().getId() != null) {
            Usuario residente = usuarioRepository.findById(visita.getUsuario().getId())
                    .orElseThrow(() -> new RuntimeException(
                            "Residente no encontrado con id: " + visita.getUsuario().getId()));
            visita.setUsuario(residente);
        }
        if (visita.getVisibleAdmin() == null) {
            visita.setVisibleAdmin(true);
        }
        return visitaRepository.save(visita);
    }

    public Visita marcarSalida(Long id) {
        Visita visita = visitaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Visita no encontrada con id: " + id));
        visita.setEstado("Salió");
        visita.setFechaSalida(LocalDateTime.now());
        return visitaRepository.save(visita);
    }

    public Visita ocultarParaAdmin(Long id) {
        Visita visita = visitaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Visita no encontrada con id: " + id));
        visita.setVisibleAdmin(false);
        return visitaRepository.save(visita);
    }

    public void eliminarVisita(Long id) {
        visitaRepository.deleteById(id);
    }
}