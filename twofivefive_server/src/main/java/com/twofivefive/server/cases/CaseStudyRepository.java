package com.twofivefive.server.cases;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseStudyRepository extends JpaRepository<CaseStudy, Long> {

	List<CaseStudy> findAllByOrderByYearDescIdAsc();

	Optional<CaseStudy> findBySlug(String slug);

	boolean existsBySlug(String slug);

}
