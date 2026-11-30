package com.miconjuntoya.miconjuntoya.service;

import com.miconjuntoya.miconjuntoya.model.Usuario;
import com.miconjuntoya.miconjuntoya.repository.UsuarioRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    public Optional<Usuario> obtenerUsuarioPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    public Usuario loginAdmin(String email, String password) {
        if (email == null || password == null || email.trim().isEmpty() || password.trim().isEmpty()) {
            throw new RuntimeException("Debes ingresar correo y contraseña.");
        }

        Usuario usuario = usuarioRepository.findByEmail(email.trim())
                .orElseThrow(() -> new RuntimeException("Credenciales inválidas."));

        if (!password.equals(usuario.getPassword())) {
            throw new RuntimeException("Credenciales inválidas.");
        }

        if (usuario.getRol() != Usuario.Rol.ADMIN) {
            throw new RuntimeException("Esta cuenta no tiene permisos de administrador.");
        }

        return usuario;
    }

    public Usuario loginResidente(String email, String password) {
        if (email == null || password == null || email.trim().isEmpty() || password.trim().isEmpty()) {
            throw new RuntimeException("Debes ingresar correo y contraseña.");
        }

        Usuario usuario = usuarioRepository.findByEmail(email.trim())
                .orElseThrow(() -> new RuntimeException("Credenciales inválidas."));

        if (!password.equals(usuario.getPassword())) {
            throw new RuntimeException("Credenciales inválidas.");
        }

        if (usuario.getRol() != Usuario.Rol.RESIDENTE) {
            throw new RuntimeException("Esta cuenta no corresponde a un residente.");
        }

        return usuario;
    }

    public Usuario guardarUsuario(Usuario usuario) {
        if (usuario.getRol() == null) {
            usuario.setRol(Usuario.Rol.RESIDENTE);
        }
        return usuarioRepository.save(usuario);
    }

    public Usuario actualizarUsuario(Long id, Usuario datosActualizados) {
        Usuario existente = usuarioRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado con id: " + id));

        if (datosActualizados.getNombre() != null) {
            existente.setNombre(datosActualizados.getNombre());
        }
        if (datosActualizados.getEmail() != null) {
            existente.setEmail(datosActualizados.getEmail());
        }
        if (datosActualizados.getRol() != null) {
            existente.setRol(datosActualizados.getRol());
        }
        if (datosActualizados.getTorre() != null) {
            existente.setTorre(datosActualizados.getTorre());
        }
        if (datosActualizados.getApartamento() != null) {
            existente.setApartamento(datosActualizados.getApartamento());
        }
        if (datosActualizados.getPassword() != null && !datosActualizados.getPassword().trim().isEmpty()) {
            existente.setPassword(datosActualizados.getPassword());
        }

        return usuarioRepository.save(existente);
    }

    public void eliminarUsuario(Long id) {
        usuarioRepository.deleteById(id);
    }
}