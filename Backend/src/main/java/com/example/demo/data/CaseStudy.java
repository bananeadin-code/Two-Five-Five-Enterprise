package com.example.demo.data;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Proyecto / caso de estudio del portafolio. Un registro = un CaseStudy del frontend.
 *
 * Los campos que en la interfaz son `| null` (domain y cover) se dejan nullable = true.
 * Los textos largos se declaran como TEXT para que SQLite no los recorte.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "case_studies")
public class CaseStudy {

    /** Id interno de la fila. No viaja al frontend como identificador publico. */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * Identificador publico y legible del proyecto ("migracion-nube-hotel").
     * Es el que se usa en las URLs del frontend (/casos/migracion-nube-hotel),
     * por eso es unico y obligatorio.
     */
    @Column(nullable = false, unique = true)
    private String slug;

    /** Titulo del proyecto. Obligatorio. */
    @Column(nullable = false)
    private String title;

    /** Cliente o empresa para la que se hizo. Obligatorio. */
    @Column(nullable = false)
    private String client;

    /** Anio de ejecucion. Obligatorio en la interfaz. */
    @Column(nullable = false)
    private Integer year;

    /**
     * Categoria del proyecto. En el frontend es ServiceCategoryId, y aqui es la
     * relacion con la tabla categories a traves de category_id.
     * Es uni-direccional a proposito: no queremos que la categoria devuelva
     * todos sus proyectos (romperia el JSON con recursiones).
     */
    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private ServiceCategory category;

    /** Sector / dominio del cliente ("Hoteleria", "Retail"). Opcional. */
    private String domain;

    /** Resumen corto que se muestra en la tarjeta del proyecto. Obligatorio. */
    @Column(nullable = false, length = 500)
    private String summary;

    /** Descripcion del reto / problema del cliente. Obligatorio. */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String challenge;

    /** Descripcion de la solucion implementada. Obligatorio. */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String solution;

    /** Resultado o impacto obtenido (en singular, como en la interfaz). Obligatorio. */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String result;

    /**
     * Tecnologias / stack del proyecto, como lista de textos.
     * Se guarda en su propia tabla (case_study_stack) para que el JSON salga
     * tal cual lo espera el frontend: ["Java", "Spring Boot", "SQLite"].
     */
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "case_study_stack", joinColumns = @JoinColumn(name = "case_study_id"))
    @Column(name = "technology", nullable = false)
    private List<String> stack = new ArrayList<>();

    /** Marca el proyecto para destacarlo en la pagina principal. Obligatorio. */
    @Column(nullable = false)
    private boolean featured = false;

    /** URL de la imagen de portada (Cloudinary, S3, servidor propio, etc.). Opcional. */
    private String cover;

    /** Fecha de creacion del registro, para ordenar del mas nuevo al mas viejo. */
    @Column(nullable = false)
    private Instant createdAt = Instant.now();
}
