package com.miconjuntoya.miconjuntoya.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String nombre;
    private String email;
    private String password;

    @Enumerated(EnumType.STRING)
    private Rol rol; // ADMIN o RESIDENTE

    private String torre;
    private String apartamento;

    @Column(name = "fecha_creacion", updatable = false, insertable = false)
    private String fechaCreacion;

    public enum Rol {
        ADMIN, RESIDENTE
    }
}