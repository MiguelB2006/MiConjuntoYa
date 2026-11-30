package com.miconjuntoya.miconjuntoya.controller;

import com.miconjuntoya.miconjuntoya.model.ZonaComun;
import com.miconjuntoya.miconjuntoya.service.ZonaComunService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/zonas-comunes")
public class ZonaComunController {

    private final ZonaComunService zonaComunService;

    public ZonaComunController(ZonaComunService zonaComunService) {
        this.zonaComunService = zonaComunService;
    }

    @GetMapping
    public List<ZonaComun> listarZonasComunes() {
        return zonaComunService.listarZonasComunes();
    }

    @GetMapping("/{id}")
    public Optional<ZonaComun> obtenerZonaPorId(@PathVariable Long id) {
        return zonaComunService.obtenerZonaPorId(id);
    }

    @PostMapping
    public ZonaComun guardarZona(@RequestBody ZonaComun zonaComun) {
        return zonaComunService.guardarZona(zonaComun);
    }

    @DeleteMapping("/{id}")
    public void eliminarZona(@PathVariable Long id) {
        zonaComunService.eliminarZona(id);
    }
}