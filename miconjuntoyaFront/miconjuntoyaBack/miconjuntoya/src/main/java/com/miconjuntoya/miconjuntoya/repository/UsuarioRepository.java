package com.miconjuntoya.miconjuntoya.repository;

import com.miconjuntoya.miconjuntoya.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
}