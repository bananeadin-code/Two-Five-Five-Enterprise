package com.twofivefive.server.security;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("app.login")
public record LoginProperties(@Min(1) int maxAttempts, @NotNull Duration lockDuration, boolean secureCookies) {
}
