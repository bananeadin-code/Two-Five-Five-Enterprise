package com.twofivefive.server.covers;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.unit.DataSize;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties("app.covers")
public record CoverProperties(@NotBlank String dir, @NotNull DataSize maxSize) {
}
