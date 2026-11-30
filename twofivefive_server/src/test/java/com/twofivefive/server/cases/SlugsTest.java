package com.twofivefive.server.cases;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class SlugsTest {

	@Test
	void removesAccentsSymbolsAndExtraDashes() {
		assertThat(Slugs.from("  Migración a la Nube (2025)!  ")).isEqualTo("migracion-a-la-nube-2025");
	}

	@Test
	void returnsEmptyWhenNothingUsableRemains() {
		assertThat(Slugs.from("¡¿?!")).isEmpty();
	}

	@Test
	void capsTheLengthWithoutATrailingDash() {
		String slug = Slugs.from("palabra ".repeat(20));
		assertThat(slug).hasSizeLessThanOrEqualTo(80).doesNotEndWith("-").matches(Slugs.PATTERN);
	}

}
