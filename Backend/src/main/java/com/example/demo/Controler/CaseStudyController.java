package com.example.demo.Controler;

import com.example.demo.Repository.CaseStudyRepository;
import com.example.demo.Repository.ServiceCategoryRepository;
import com.example.demo.data.CaseStudy;
import com.example.demo.data.CaseStudyRequest;
import com.example.demo.data.ServiceCategory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.text.Normalizer;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * CRUD de proyectos del portafolio (los que en el frontend son CaseStudy).
 *
 * El identificador de las rutas es el slug, no el id numerico: el frontend arma
 * URLs como /casos/{slug} y consulta el detalle con ese mismo valor.
 * Tambien se puede filtrar la lista por categoria y por destacados.
 */
@RestController
@RequestMapping("/api/case-studies")
public class CaseStudyController {

    private final CaseStudyRepository caseStudyRepository;
    private final ServiceCategoryRepository categoryRepository;

    public CaseStudyController(CaseStudyRepository caseStudyRepository,
                               ServiceCategoryRepository categoryRepository) {
        this.caseStudyRepository = caseStudyRepository;
        this.categoryRepository = categoryRepository;
    }

    /**
     * GET /api/case-studies
     * GET /api/case-studies?categoryId=cloud
     * GET /api/case-studies?featured=true
     * GET /api/case-studies?categoryId=cloud&featured=true
     */
    @GetMapping
    public List<CaseStudy> getAll(@RequestParam(required = false) String categoryId,
                                  @RequestParam(required = false) Boolean featured) {
        boolean soloDestacados = Boolean.TRUE.equals(featured);

        if (categoryId != null && soloDestacados) {
            return caseStudyRepository.findByFeaturedTrueAndCategoryId(categoryId);
        }
        if (categoryId != null) {
            return caseStudyRepository.findByCategoryId(categoryId);
        }
        if (soloDestacados) {
            return caseStudyRepository.findByFeaturedTrue();
        }
        return caseStudyRepository.findAll();
    }

    /** GET /api/case-studies/{slug} */
    @GetMapping("/{slug}")
    public ResponseEntity<CaseStudy> getBySlug(@PathVariable String slug) {
        return caseStudyRepository.findBySlug(slug)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody CaseStudyRequest request) {
        String error = validar(request);
        if (error != null) {
            return ResponseEntity.badRequest().body(error);
        }

        String slug = resolverSlug(request);
        if (slug == null) {
            return ResponseEntity.badRequest().body("El slug no se pudo generar: revisa el titulo");
        }
        if (caseStudyRepository.existsBySlug(slug)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Ya existe un proyecto con el slug " + slug);
        }

        CaseStudy caseStudy = new CaseStudy();
        caseStudy.setSlug(slug);
        aplicar(caseStudy, request);

        CaseStudy saved = caseStudyRepository.save(caseStudy);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/{slug}")
    public ResponseEntity<?> update(@PathVariable String slug, @RequestBody CaseStudyRequest request) {
        String error = validar(request);
        if (error != null) {
            return ResponseEntity.badRequest().body(error);
        }

        return caseStudyRepository.findBySlug(slug)
                .map(caseStudy -> {
                    String nuevoSlug = resolverSlug(request);
                    if (nuevoSlug == null) {
                        return ResponseEntity.badRequest().body("El slug no se pudo generar: revisa el titulo");
                    }
                    // Solo valida conflicto si el slug realmente cambia.
                    if (!nuevoSlug.equals(caseStudy.getSlug()) && caseStudyRepository.existsBySlug(nuevoSlug)) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body("Ya existe un proyecto con el slug " + nuevoSlug);
                    }
                    caseStudy.setSlug(nuevoSlug);
                    aplicar(caseStudy, request);
                    return ResponseEntity.ok(caseStudyRepository.save(caseStudy));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{slug}")
    public ResponseEntity<Void> delete(@PathVariable String slug) {
        return caseStudyRepository.findBySlug(slug)
                .map(caseStudy -> {
                    caseStudyRepository.delete(caseStudy);
                    return ResponseEntity.noContent().<Void>build();
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /** Reglas minimas: lo que en la interfaz no admite null no puede venir vacio. */
    private String validar(CaseStudyRequest request) {
        if (request.title() == null || request.title().isBlank()) {
            return "El titulo es obligatorio";
        }
        if (request.client() == null || request.client().isBlank()) {
            return "El cliente es obligatorio";
        }
        if (request.year() == null) {
            return "El anio es obligatorio";
        }
        if (request.summary() == null || request.summary().isBlank()) {
            return "El resumen es obligatorio";
        }
        if (request.challenge() == null || request.challenge().isBlank()) {
            return "El reto (challenge) es obligatorio";
        }
        if (request.solution() == null || request.solution().isBlank()) {
            return "La solucion es obligatoria";
        }
        if (request.result() == null || request.result().isBlank()) {
            return "El resultado (result) es obligatorio";
        }
        if (request.categoryId() == null || request.categoryId().isBlank()) {
            return "La categoria (categoryId) es obligatoria";
        }
        if (!categoryRepository.existsById(request.categoryId())) {
            return "La categoria indicada no existe";
        }
        return null;
    }

    /** Usa el slug enviado o, si no viene, lo genera a partir del titulo. */
    private String resolverSlug(CaseStudyRequest request) {
        String fuente = (request.slug() != null && !request.slug().isBlank())
                ? request.slug()
                : request.title();
        String slug = aSlug(fuente);
        return slug.isBlank() ? null : slug;
    }

    /**
     * "Migracion a la Nube (2025)" -> "migracion-a-la-nube-2025".
     * Quita tildes y deja solo minusculas, numeros y guiones.
     */
    private String aSlug(String texto) {
        if (texto == null) {
            return "";
        }
        String sinTildes = Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return sinTildes.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-+|-+$)", "");
    }

    /** Copia los campos del DTO a la entidad, resolviendo la categoria por su id. */
    private void aplicar(CaseStudy caseStudy, CaseStudyRequest request) {
        ServiceCategory category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new IllegalArgumentException("La categoria no existe"));

        caseStudy.setTitle(request.title().trim());
        caseStudy.setClient(request.client().trim());
        caseStudy.setYear(request.year());
        caseStudy.setCategory(category);
        caseStudy.setDomain(request.domain());
        caseStudy.setSummary(request.summary().trim());
        caseStudy.setChallenge(request.challenge());
        caseStudy.setSolution(request.solution());
        caseStudy.setResult(request.result());
        caseStudy.setStack(limpiarStack(request.stack()));
        caseStudy.setFeatured(Boolean.TRUE.equals(request.featured()));
        caseStudy.setCover(request.cover());
        if (caseStudy.getCreatedAt() == null) {
            caseStudy.setCreatedAt(Instant.now());
        }
    }

    /** Quita nulos y textos vacios para no guardar entradas basura en el stack. */
    private List<String> limpiarStack(List<String> stack) {
        List<String> limpio = new ArrayList<>();
        if (stack != null) {
            for (String tecnologia : stack) {
                if (tecnologia != null && !tecnologia.isBlank()) {
                    limpio.add(tecnologia.trim());
                }
            }
        }
        return limpio;
    }
}
