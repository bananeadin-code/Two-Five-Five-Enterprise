package com.twofivefive.server.cases;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cases")
public class PublicCaseController {

	private final CaseStudyService service;

	public PublicCaseController(CaseStudyService service) {
		this.service = service;
	}

	@GetMapping
	public List<CaseStudyResponse> list() {
		return service.list();
	}

	@GetMapping("/{slug}")
	public CaseStudyResponse show(@PathVariable String slug) {
		return service.find(slug);
	}

}
