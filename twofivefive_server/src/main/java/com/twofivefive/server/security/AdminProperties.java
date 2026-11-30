package com.twofivefive.server.security;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.admin")
public record AdminProperties(String username, String passwordHash) {

	private static final String BCRYPT = "^\\$2[aby]?\\$\\d{2}\\$[./0-9A-Za-z]{53}$";

	boolean isConfigured() {
		return username != null && !username.isBlank() && passwordHash != null && !passwordHash.isBlank();
	}

	boolean hasBcryptHash() {
		return passwordHash != null && passwordHash.matches(BCRYPT);
	}

}
