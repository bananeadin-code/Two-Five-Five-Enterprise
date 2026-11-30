package com.example.demo.config;

import com.example.demo.Repository.ServiceCategoryRepository;
import com.example.demo.data.ServiceCategory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Inserta las categorias base la primera vez que arranca la aplicacion.
 *
 * Los ids son los mismos que espera el frontend en ServiceCategoryId
 * ('desarrollo' y 'cloud') y los nombres son los de CATEGORY_LABELS.
 * Es idempotente: si ya existen, no las duplica.
 */
@Component
public class CategorySeeder implements CommandLineRunner {

    private final ServiceCategoryRepository categoryRepository;

    public CategorySeeder(ServiceCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Override
    public void run(String... args) {
        crearSiNoExiste("desarrollo", "Desarrollo");
        crearSiNoExiste("cloud", "Cloud y DevOps");
    }

    private void crearSiNoExiste(String id, String nombre) {
        categoryRepository.findById(id)
                .orElseGet(() -> categoryRepository.save(new ServiceCategory(id, nombre)));
    }
}
