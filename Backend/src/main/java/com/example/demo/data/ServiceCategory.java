package com.example.demo.data;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Categoria de servicio a la que pertenece un proyecto del portafolio.
 *
 * En el frontend esto es el tipo ServiceCategoryId, que no es un numero sino
 * un identificador corto de texto: 'desarrollo' | 'cloud' (y a futuro 'pentest').
 * Por eso el id aqui es un String y no un Long autogenerado: el frontend ya sabe
 * que valor mandar y no depende de que la base le asigne un numero.
 *
 * Solo se compone de id + nombre, como se definio: su unico proposito es
 * clasificar los proyectos.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "categories")
public class ServiceCategory {

    /** Identificador usado por el frontend: 'desarrollo', 'cloud', ... */
    @Id
    @Column(length = 50)
    private String id;

    /** Nombre que se muestra en pantalla: "Desarrollo", "Cloud y DevOps", ... */
    @Column(nullable = false, unique = true)
    private String name;
}
