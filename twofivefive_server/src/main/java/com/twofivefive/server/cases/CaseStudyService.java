package com.twofivefive.server.cases;

import com.twofivefive.server.covers.CoverStorage;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class CaseStudyService {

	private final CaseStudyRepository repository;
	private final CoverStorage coverStorage;

	public CaseStudyService(CaseStudyRepository repository, CoverStorage coverStorage) {
		this.repository = repository;
		this.coverStorage = coverStorage;
	}

	public List<CaseStudyResponse> list() {
		return repository.findAllByOrderByYearDescIdAsc().stream().map(CaseStudyResponse::from).toList();
	}

	public CaseStudyResponse find(String slug) {
		return CaseStudyResponse.from(load(slug));
	}

	@Transactional
	public CaseStudyResponse create(CaseStudyRequest request) {
		String slug = resolveSlug(request);
		if (repository.existsBySlug(slug)) {
			throw InvalidSlugException.taken();
		}
		CaseStudy study = new CaseStudy(slug);
		study.apply(request);
		return CaseStudyResponse.from(repository.save(study));
	}

	@Transactional
	public CaseStudyResponse update(String slug, CaseStudyRequest request) {
		CaseStudy study = load(slug);
		String newSlug = resolveSlug(request);
		if (!newSlug.equals(study.getSlug()) && repository.existsBySlug(newSlug)) {
			throw InvalidSlugException.taken();
		}
		study.setSlug(newSlug);
		study.apply(request);
		return CaseStudyResponse.from(repository.saveAndFlush(study));
	}

	@Transactional
	public void delete(String slug) {
		CaseStudy study = load(slug);
		repository.delete(study);
		repository.flush();
		coverStorage.delete(study.getCover());
	}

	@Transactional
	public CaseStudyResponse replaceCover(String slug, byte[] image) {
		CaseStudy study = load(slug);
		String previous = study.getCover();
		study.setCover(coverStorage.store(image));
		repository.flush();
		coverStorage.delete(previous);
		return CaseStudyResponse.from(study);
	}

	@Transactional
	public CaseStudyResponse removeCover(String slug) {
		CaseStudy study = load(slug);
		String previous = study.getCover();
		study.setCover(null);
		repository.flush();
		coverStorage.delete(previous);
		return CaseStudyResponse.from(study);
	}

	boolean isEmpty() {
		return repository.count() == 0;
	}

	private CaseStudy load(String slug) {
		return repository.findBySlug(slug).orElseThrow(CaseNotFoundException::new);
	}

	private static String resolveSlug(CaseStudyRequest request) {
		boolean provided = request.slug() != null && !request.slug().isBlank();
		String slug = Slugs.from(provided ? request.slug() : request.title());
		if (slug.isEmpty()) {
			throw InvalidSlugException.empty();
		}
		return slug;
	}

}
