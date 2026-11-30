package com.example.demo.Controler;

import com.example.demo.Repository.CaseStudyRepository;
import com.example.demo.Repository.ServiceCategoryRepository;
import com.example.demo.data.ServiceCategory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;

/**
 * CRUD de categorias de servicio (desarrollo, cloud, ...).
 * El frontend las necesita para sus pestanas y para mandar categoryId al crear un proyecto.
 *
 * El id es el mismo valor que usa el frontend (ServiceCategoryId): "desarrollo", "cloud".
 */
@RestController
@RequestMapping("/api/categories")
public class ServiceCategoryController {

    private final ServiceCategoryRepository categoryRepository;
    private final CaseStudyRepository caseStudyRepository;

    public ServiceCategoryController(ServiceCategoryRepository categoryRepository,
                                     CaseStudyRepository caseStudyRepository) {
        this.categoryRepository = categoryRepository;
        this.caseStudyRepository = caseStudyRepository;
    }

    @GetMapping
    public List<ServiceCategory> getAll() {
        return categoryRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceCategory> getById(@PathVariable String id) {
        return categoryRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody ServiceCategory category) {
        String error = validar(category);
        if (error != null) {
            return ResponseEntity.badRequest().body(error);
        }

        String id = normalizarId(category.getId());
        if (categoryRepository.existsById(id)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("La categoria ya existe");
        }
        if (categoryRepository.findByName(category.getName()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Ya hay una categoria con ese nombre");
        }

        ServiceCategory nueva = new ServiceCategory(id, category.getName().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryRepository.save(nueva));
    }

    /** El id no se cambia: es la referencia que ya usan los proyectos existentes. */
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody ServiceCategory details) {
        return categoryRepository.findById(id)
                .map(category -> {
                    if (details.getName() == null || details.getName().isBlank()) {
                        return ResponseEntity.badRequest().body("El nombre de la categoria es obligatorio");
                    }
                    category.setName(details.getName().trim());
                    return ResponseEntity.ok(categoryRepository.save(category));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable String id) {
        if (!categoryRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        // No se permite dejar proyectos huerfanos (category_id es obligatorio).
        if (!caseStudyRepository.findByCategoryId(id).isEmpty()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("No se puede borrar: la categoria tiene proyectos asociados");
        }
        categoryRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private String validar(ServiceCategory category) {
        if (category.getId() == null || category.getId().isBlank()) {
            return "El id de la categoria es obligatorio (ej: desarrollo, cloud)";
        }
        if (category.getName() == null || category.getName().isBlank()) {
            return "El nombre de la categoria es obligatorio";
        }
        return null;
    }

    /** "Cloud" -> "cloud": el id siempre va en minusculas para que coincida con el frontend. */
    private String normalizarId(String id) {
        return id.trim().toLowerCase(Locale.ROOT);
    }
}
