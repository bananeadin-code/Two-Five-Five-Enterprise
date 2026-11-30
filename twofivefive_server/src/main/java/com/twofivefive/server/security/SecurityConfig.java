package com.twofivefive.server.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfToken;
import tools.jackson.databind.json.JsonMapper;

@Configuration
public class SecurityConfig {

	static final String LOGIN_PATH = "/api/auth/login";
	static final String LOGOUT_PATH = "/api/auth/logout";

	private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);

	private final JsonMapper jsonMapper;

	public SecurityConfig(JsonMapper jsonMapper) {
		this.jsonMapper = jsonMapper;
	}

	@Bean
	SecurityFilterChain securityFilterChain(HttpSecurity http, LoginThrottle throttle, LoginProperties login) {
		CookieCsrfTokenRepository csrfTokens = CookieCsrfTokenRepository.withHttpOnlyFalse();
		csrfTokens.setCookiePath("/");
		csrfTokens.setCookieCustomizer(cookie -> cookie.secure(login.secureCookies()).sameSite("Strict"));

		http
				.authorizeHttpRequests(requests -> requests
						.requestMatchers("/api/admin/**").hasRole("ADMIN")
						.anyRequest().permitAll())
				.csrf(csrf -> csrf
						.spa()
						.csrfTokenRepository(csrfTokens)
						.ignoringRequestMatchers("/api/contact"))
				.formLogin(form -> form
						.loginPage("/admin/login")
						.loginProcessingUrl(LOGIN_PATH)
						.successHandler((request, response, authentication) -> {
							throttle.reset(request.getRemoteAddr());
							renderCsrfToken(request);
							writeJson(response, HttpStatus.OK, new SessionResponse(true, authentication.getName()));
						})
						.failureHandler((request, response, exception) -> {
							throttle.recordFailure(request.getRemoteAddr());
							writeJson(response, HttpStatus.UNAUTHORIZED, Map.of("error", "invalid_credentials"));
						}))
				.logout(logout -> logout
						.logoutUrl(LOGOUT_PATH)
						.logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
				.exceptionHandling(errors -> errors
						.authenticationEntryPoint((request, response, exception) ->
								writeJson(response, HttpStatus.UNAUTHORIZED, Map.of("error", "unauthenticated")))
						.accessDeniedHandler((request, response, exception) ->
								writeJson(response, HttpStatus.FORBIDDEN, Map.of("error", "forbidden"))))
				.requestCache(AbstractHttpConfigurer::disable)
				.httpBasic(AbstractHttpConfigurer::disable)
				.addFilterBefore(new LoginThrottleFilter(throttle), UsernamePasswordAuthenticationFilter.class);
		return http.build();
	}

	@Bean
	UserDetailsService userDetailsService(AdminProperties admin) {
		if (!admin.isConfigured()) {
			log.warn("No admin user configured: the admin panel login is disabled");
			return new InMemoryUserDetailsManager();
		}
		if (!admin.hasBcryptHash()) {
			throw new IllegalStateException("app.admin.password-hash must be a BCrypt hash");
		}
		return new InMemoryUserDetailsManager(User.withUsername(admin.username().trim())
				.password(admin.passwordHash())
				.roles("ADMIN")
				.build());
	}

	@Bean
	PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	private static void renderCsrfToken(HttpServletRequest request) {
		if (request.getAttribute(CsrfToken.class.getName()) instanceof CsrfToken token) {
			token.getToken();
		}
	}

	private void writeJson(HttpServletResponse response, HttpStatus status, Object body) throws IOException {
		response.setStatus(status.value());
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		jsonMapper.writeValue(response.getOutputStream(), body);
	}

}
