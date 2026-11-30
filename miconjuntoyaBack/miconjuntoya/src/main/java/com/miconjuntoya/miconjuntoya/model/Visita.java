package com.miconjuntoya.miconjuntoya.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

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
    private LocalDateTime fechaIngreso;

    @Column(name = "fecha_salida")
    private LocalDateTime fechaSalida;

    private String estado; // Programada, En conjunto, Salió

    @Column(name = "visible_admin", nullable = false)
    private Boolean visibleAdmin = true;
}