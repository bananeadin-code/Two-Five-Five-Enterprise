package com.twofivefive.server.cases;

import com.twofivefive.server.covers.CoverStorage;
import java.util.List;

public record CaseStudyResponse(
		String slug,
		String title,
		String client,
		int year,
		String category,
		String domain,
		String summary,
		String challenge,
		String solution,
		String result,
		List<String> stack,
		boolean featured,
		String cover) {

	static CaseStudyResponse from(CaseStudy study) {
		return new CaseStudyResponse(
				study.getSlug(),
				study.getTitle(),
				study.getClient(),
				study.getYear(),
				study.getCategory(),
				study.getDomain(),
				study.getSummary(),
				study.getChallenge(),
				study.getSolution(),
				study.getResult(),
				study.getStack(),
				study.isFeatured(),
				CoverStorage.publicUrl(study.getCover()));
	}

}
