package com.twofivefive.server.cases;

import java.text.Normalizer;
import java.util.Locale;

final class Slugs {

	static final String PATTERN = "^[a-z0-9]+(-[a-z0-9]+)*$";

	private static final int MAX_LENGTH = 80;

	private Slugs() {
	}

	static String from(String text) {
		String plain = Normalizer.normalize(text, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
		String slug = plain.toLowerCase(Locale.ROOT)
				.replaceAll("[^a-z0-9]+", "-")
				.replaceAll("(^-+|-+$)", "");
		return slug.length() <= MAX_LENGTH ? slug : slug.substring(0, MAX_LENGTH).replaceAll("-+$", "");
	}

}
