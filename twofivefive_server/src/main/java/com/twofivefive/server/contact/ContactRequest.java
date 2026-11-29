package com.twofivefive.server.contact;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public record ContactRequest(
		@NotNull @Size(max = 10) List<@NotBlank @Pattern(regexp = OPTION_ID) String> services,
		@Size(max = 10) List<@NotBlank @Size(max = 80) String> serviceLabels,
		@Pattern(regexp = OPTION_ID) String budget,
		@Size(max = 80) String budgetLabel,
		@NotBlank @Size(max = 100) String name,
		@NotBlank @Email @Size(max = 254) String email,
		@Size(max = 120) String company,
		@NotBlank @Size(min = 20, max = 2000) String message) {

	static final String OPTION_ID = "^[a-z0-9-]{1,40}$";

}
