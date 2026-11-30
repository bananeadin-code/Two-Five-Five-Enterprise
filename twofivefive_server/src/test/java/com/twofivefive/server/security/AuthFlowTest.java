package com.twofivefive.server.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.servlet.http.Cookie;
import java.util.Arrays;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = {
		"app.login.max-attempts=3",
		"app.login.lock-duration=15m",
})
@AutoConfigureMockMvc
class AuthFlowTest {

	private static final String PASSWORD = "contraseña-de-prueba";
	private static final String CSRF_COOKIE = "XSRF-TOKEN";
	private static final String CSRF_HEADER = "X-XSRF-TOKEN";

	@Autowired
	private MockMvc mockMvc;

	@DynamicPropertySource
	static void adminUser(DynamicPropertyRegistry registry) {
		registry.add("app.admin.username", () -> "admin");
		registry.add("app.admin.password-hash", () -> new BCryptPasswordEncoder(4).encode(PASSWORD));
	}

	private Cookie csrfCookie() throws Exception {
		MockHttpServletResponse response = mockMvc.perform(get("/api/auth/session"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.authenticated").value(false))
				.andReturn().getResponse();
		Cookie cookie = response.getCookie(CSRF_COOKIE);
		assertThat(cookie).isNotNull();
		assertThat(cookie.isHttpOnly()).isFalse();
		assertThat(cookie.getSecure()).isTrue();
		assertThat(cookie.getAttribute("SameSite")).isEqualTo("Strict");
		return cookie;
	}

	private static MockHttpServletRequestBuilder login(String password, Cookie csrf, String ip) {
		return post("/api/auth/login")
				.param("username", "admin")
				.param("password", password)
				.cookie(csrf)
				.header(CSRF_HEADER, csrf.getValue())
				.with(request -> {
					request.setRemoteAddr(ip);
					return request;
				});
	}

	@Test
	void logsInWithTheConfiguredAdminAndOpensTheAdminApi() throws Exception {
		Cookie csrf = csrfCookie();

		MvcResult result = mockMvc.perform(login(PASSWORD, csrf, "10.1.0.1"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.authenticated").value(true))
				.andExpect(jsonPath("$.username").value("admin"))
				.andReturn();
		MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
		Cookie rotated = Arrays.stream(result.getResponse().getCookies())
				.filter(cookie -> CSRF_COOKIE.equals(cookie.getName()))
				.reduce((first, last) -> last)
				.orElse(null);
		assertThat(session).isNotNull();
		assertThat(rotated).isNotNull();
		assertThat(rotated.getValue()).isNotEmpty().isNotEqualTo(csrf.getValue());

		mockMvc.perform(get("/api/admin/cases").session(session)).andExpect(status().isOk());
		mockMvc.perform(get("/api/auth/session").session(session))
				.andExpect(jsonPath("$.authenticated").value(true))
				.andExpect(jsonPath("$.username").value("admin"));

		mockMvc.perform(post("/api/auth/logout").session(session).cookie(rotated).header(CSRF_HEADER, rotated.getValue()))
				.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/admin/cases").session(session)).andExpect(status().isUnauthorized());
	}

	@Test
	void rejectsAWrongPasswordWithAGenericError() throws Exception {
		mockMvc.perform(login("otra-cosa", csrfCookie(), "10.1.0.2"))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.error").value("invalid_credentials"));
	}

	@Test
	void rejectsALoginWithoutTheCsrfToken() throws Exception {
		mockMvc.perform(post("/api/auth/login").param("username", "admin").param("password", PASSWORD))
				.andExpect(status().isForbidden());
	}

	@Test
	void locksTheAddressAfterRepeatedFailuresEvenWithTheRightPassword() throws Exception {
		Cookie csrf = csrfCookie();
		for (int attempt = 0; attempt < 3; attempt++) {
			mockMvc.perform(login("incorrecta", csrf, "10.1.0.3")).andExpect(status().isUnauthorized());
		}

		mockMvc.perform(login(PASSWORD, csrf, "10.1.0.3"))
				.andExpect(status().isTooManyRequests())
				.andExpect(header().exists(HttpHeaders.RETRY_AFTER));

		mockMvc.perform(login(PASSWORD, csrf, "10.1.0.4")).andExpect(status().isOk());
	}

}
