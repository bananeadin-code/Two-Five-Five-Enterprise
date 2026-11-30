package com.example.demo.Repository;

import com.example.demo.data.CaseStudy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CaseStudyRepository extends JpaRepository<CaseStudy, Long> {

    /** Busca un proyecto por su slug, que es el identificador que usa el frontend. */
    Optional<CaseStudy> findBySlug(String slug);

    /** Para validar que el slug no se repita antes de guardar. */
    boolean existsBySlug(String slug);

    /** Proyectos de una categoria concreta (para las pestanas Desarrollo / Cloud y DevOps). */
    List<CaseStudy> findByCategoryId(String categoryId);

    /** Proyectos destacados (para la seccion principal del portafolio). */
    List<CaseStudy> findByFeaturedTrue();

    /** Proyectos de una categoria que ademas esten destacados. */
    List<CaseStudy> findByFeaturedTrueAndCategoryId(String categoryId);
}
