package com.miconjuntoya.miconjuntoya.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "pqrs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Pqrs {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    private String tipo; // Peticion, Queja, Reclamo, Sugerencia
    private String asunto;
    private String descripcion;
    private String estado; // Pendiente, En revision, Resuelto

    @Column(name = "fecha_creacion", updatable = false, insertable = false)
    private String fechaCreacion;
}