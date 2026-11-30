package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.ZonaComun;
import com.miconjuntoya.miconjuntoya.repository.ZonaComunRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ZonaComunService {

    private final ZonaComunRepository zonaComunRepository;

    public ZonaComunService(ZonaComunRepository zonaComunRepository) {
        this.zonaComunRepository = zonaComunRepository;
    }

    public List<ZonaComun> listarZonasComunes() {
        return zonaComunRepository.findAll();
    }

    public Optional<ZonaComun> obtenerZonaPorId(Long id) {
        return zonaComunRepository.findById(id);
    }

    public ZonaComun guardarZona(ZonaComun zonaComun) {
        return zonaComunRepository.save(zonaComun);
    }

    public void eliminarZona(Long id) {
        zonaComunRepository.deleteById(id);
    }
}