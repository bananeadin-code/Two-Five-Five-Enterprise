package com.twofivefive.server.security;

public record SessionResponse(boolean authenticated, String username) {

	static SessionResponse anonymous() {
		return new SessionResponse(false, null);
	}

}
