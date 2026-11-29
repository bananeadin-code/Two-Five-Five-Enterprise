package com.twofivefive.server.mail;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("app.mail")
public record MailProperties(
		@NotBlank String resendApiKey,
		@NotBlank String resendBaseUrl,
		@NotBlank String from,
		@NotBlank @Email String to) {
}
