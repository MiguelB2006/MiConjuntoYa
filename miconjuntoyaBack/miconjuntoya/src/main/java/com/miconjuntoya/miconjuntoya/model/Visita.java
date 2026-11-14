package com.miconjuntoya.miconjuntoya.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "visitantes")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Visita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario; // Residente que autoriza

    private String nombre;
    private String tipo; // Familiar, Servicio, Visita, Mantenimiento

    @Column(name = "fecha_ingreso")
    private String fechaIngreso;

    @Column(name = "fecha_salida")
    private String fechaSalida;

    private String estado; // En conjunto, Salió
}