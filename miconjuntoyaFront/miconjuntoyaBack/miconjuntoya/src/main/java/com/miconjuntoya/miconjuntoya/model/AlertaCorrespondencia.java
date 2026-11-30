package com.miconjuntoya.miconjuntoya.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "alertas_correspondencia")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AlertaCorrespondencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    private String tipo; // Paquete, Recibo, Mensaje Administrativo, Alerta
    private String titulo;
    private String detalle;
    private Boolean leida;

    @Column(name = "fecha_envio", updatable = false, insertable = false)
    private String fechaEnvio;
}
