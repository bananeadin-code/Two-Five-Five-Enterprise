package com.twofivefive.server.cases;

import jakarta.validation.Valid;
import java.io.IOException;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/admin/cases")
public class AdminCaseController {

	private final CaseStudyService service;

	public AdminCaseController(CaseStudyService service) {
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

	@PostMapping
	@ResponseStatus(HttpStatus.CREATED)
	public CaseStudyResponse create(@Valid @RequestBody CaseStudyRequest request) {
		return service.create(request);
	}

	@PutMapping("/{slug}")
	public CaseStudyResponse update(@PathVariable String slug, @Valid @RequestBody CaseStudyRequest request) {
		return service.update(slug, request);
	}

	@DeleteMapping("/{slug}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void delete(@PathVariable String slug) {
		service.delete(slug);
	}

	@PostMapping(path = "/{slug}/cover", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	public CaseStudyResponse uploadCover(@PathVariable String slug, @RequestPart("file") MultipartFile file)
			throws IOException {
		return service.replaceCover(slug, file.getBytes());
	}

	@DeleteMapping("/{slug}/cover")
	public CaseStudyResponse removeCover(@PathVariable String slug) {
		return service.removeCover(slug);
	}

}
