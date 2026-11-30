package com.twofivefive.server.cases;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record CaseStudyRequest(
		@Size(max = 80) @Pattern(regexp = Slugs.PATTERN) String slug,
		@NotBlank @Size(max = 120) String title,
		@NotBlank @Size(max = 120) String client,
		@NotNull @Min(2000) @Max(2100) Integer year,
		@NotNull @Pattern(regexp = "desarrollo|cloud") String category,
		@Size(max = 120) String domain,
		@NotBlank @Size(max = 300) String summary,
		@NotBlank @Size(max = 2000) String challenge,
		@NotBlank @Size(max = 2000) String solution,
		@NotBlank @Size(max = 2000) String result,
		@NotNull @Size(max = 12) List<@NotBlank @Size(max = 40) String> stack,
		boolean featured) {
}
