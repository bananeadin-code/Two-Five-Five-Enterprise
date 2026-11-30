package com.twofivefive.server.security;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

	@GetMapping("/session")
	public SessionResponse session(@AuthenticationPrincipal UserDetails user, CsrfToken csrfToken) {
		csrfToken.getToken();
		return user == null ? SessionResponse.anonymous() : new SessionResponse(true, user.getUsername());
	}

}
