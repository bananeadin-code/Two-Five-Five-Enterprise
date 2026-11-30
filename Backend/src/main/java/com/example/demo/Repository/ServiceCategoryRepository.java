package com.example.demo.Repository;

import com.example.demo.data.ServiceCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ServiceCategoryRepository extends JpaRepository<ServiceCategory, String> {

    Optional<ServiceCategory> findByName(String name);
}
