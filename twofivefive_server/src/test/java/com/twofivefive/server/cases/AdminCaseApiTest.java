package com.twofivefive.server.cases;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.hamcrest.Matchers.startsWith;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

@SpringBootTest(properties = "app.seed.enabled=false")
@AutoConfigureMockMvc
class AdminCaseApiTest {

	private static final byte[] PNG = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n', 0, 0, 0, 13};

	@Autowired
	private MockMvc mockMvc;

	private static RequestPostProcessor admin() {
		return user("admin").roles("ADMIN");
	}

	private static String body(String title, String slug) {
		String slugField = slug == null ? "" : "\"slug\": \"" + slug + "\",";
		return """
				{
				  %s
				  "title": "%s",
				  "client": "Cliente de prueba",
				  "year": 2024,
				  "category": "cloud",
				  "domain": "  ",
				  "summary": "Resumen corto.",
				  "challenge": "El reto.",
				  "solution": "La solución.",
				  "result": "El resultado.",
				  "stack": ["AWS", " Terraform ", "AWS"],
				  "featured": true
				}
				""".formatted(slugField, title);
	}

	private static MockHttpServletRequestBuilder json(MockHttpServletRequestBuilder request, String body) {
		return request.contentType(MediaType.APPLICATION_JSON).content(body);
	}

	@Test
	void rejectsAnonymousVisitors() throws Exception {
		mockMvc.perform(get("/api/admin/cases"))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.error").value("unauthenticated"));
		mockMvc.perform(json(post("/api/admin/cases"), body("Nuevo", null)).with(csrf()))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void rejectsWritesWithoutACsrfToken() throws Exception {
		mockMvc.perform(json(post("/api/admin/cases"), body("Sin token", null)).with(admin()))
				.andExpect(status().isForbidden())
				.andExpect(jsonPath("$.error").value("forbidden"));
	}

	@Test
	void createsEditsAndDeletesACase() throws Exception {
		mockMvc.perform(json(post("/api/admin/cases"), body("Migración a la Nube", null)).with(admin()).with(csrf()))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.slug").value("migracion-a-la-nube"))
				.andExpect(jsonPath("$.domain").value(nullValue()))
				.andExpect(jsonPath("$.stack", hasSize(2)))
				.andExpect(jsonPath("$.stack[1]").value("Terraform"));

		mockMvc.perform(get("/api/cases/migracion-a-la-nube")).andExpect(status().isOk());

		mockMvc.perform(json(put("/api/admin/cases/migracion-a-la-nube"), body("Migración editada", "migracion-editada"))
						.with(admin()).with(csrf()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.slug").value("migracion-editada"))
				.andExpect(jsonPath("$.title").value("Migración editada"));

		mockMvc.perform(get("/api/cases/migracion-a-la-nube")).andExpect(status().isNotFound());

		mockMvc.perform(delete("/api/admin/cases/migracion-editada").with(admin()).with(csrf()))
				.andExpect(status().isNoContent());
		mockMvc.perform(get("/api/cases/migracion-editada")).andExpect(status().isNotFound());
	}

	@Test
	void refusesADuplicatedSlug() throws Exception {
		mockMvc.perform(json(post("/api/admin/cases"), body("Duplicado", "duplicado")).with(admin()).with(csrf()))
				.andExpect(status().isCreated());
		mockMvc.perform(json(post("/api/admin/cases"), body("Otro título", "duplicado")).with(admin()).with(csrf()))
				.andExpect(status().isConflict())
				.andExpect(jsonPath("$.error").value("slug_taken"));
	}

	@Test
	void validatesTheFields() throws Exception {
		String invalid = """
				{ "slug": "Con Espacios", "title": "", "year": 1990, "category": "pentest", "stack": [] }
				""";
		mockMvc.perform(json(post("/api/admin/cases"), invalid).with(admin()).with(csrf()))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.error").value("invalid_request"));
	}

	@Test
	void uploadsServesAndRemovesACover() throws Exception {
		mockMvc.perform(json(post("/api/admin/cases"), body("Con portada", "con-portada")).with(admin()).with(csrf()))
				.andExpect(status().isCreated());

		String response = mockMvc.perform(multipart("/api/admin/cases/con-portada/cover")
						.file(new MockMultipartFile("file", "foto.png", "image/png", PNG))
						.with(admin()).with(csrf()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.cover").value(startsWith("/api/covers/")))
				.andReturn().getResponse().getContentAsString();
		String cover = JsonPath.read(response, "$.cover");

		mockMvc.perform(get(cover))
				.andExpect(status().isOk())
				.andExpect(content().contentType(MediaType.IMAGE_PNG))
				.andExpect(content().bytes(PNG))
				.andExpect(header().string(HttpHeaders.CACHE_CONTROL, startsWith("max-age=")));

		mockMvc.perform(delete("/api/admin/cases/con-portada/cover").with(admin()).with(csrf()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.cover").value(nullValue()));
		mockMvc.perform(get(cover)).andExpect(status().isNotFound());
	}

	@Test
	void rejectsFilesThatAreNotImages() throws Exception {
		mockMvc.perform(json(post("/api/admin/cases"), body("Archivo falso", "archivo-falso")).with(admin()).with(csrf()))
				.andExpect(status().isCreated());

		byte[] svg = "<svg xmlns=\"http://www.w3.org/2000/svg\"><script>alert(1)</script></svg>".getBytes();
		mockMvc.perform(multipart("/api/admin/cases/archivo-falso/cover")
						.file(new MockMultipartFile("file", "x.png", "image/png", svg))
						.with(admin()).with(csrf()))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.error").value("invalid_image"));
	}

	@Test
	void acceptsEditsSentByTheBrowserFromAnAllowedOrigin() throws Exception {
		mockMvc.perform(json(post("/api/admin/cases"), body("Desde el navegador", "desde-navegador"))
						.with(admin()).with(csrf()))
				.andExpect(status().isCreated());

		mockMvc.perform(json(put("/api/admin/cases/desde-navegador"), body("Editado", "desde-navegador"))
						.header(HttpHeaders.ORIGIN, "http://localhost:4200")
						.with(admin()).with(csrf()))
				.andExpect(status().isOk());
		mockMvc.perform(delete("/api/admin/cases/desde-navegador")
						.header(HttpHeaders.ORIGIN, "http://localhost:4200")
						.with(admin()).with(csrf()))
				.andExpect(status().isNoContent());
	}

	@Test
	void rejectsEditsFromAnUnknownOrigin() throws Exception {
		mockMvc.perform(json(put("/api/admin/cases/cualquiera"), body("Ajeno", null))
						.header(HttpHeaders.ORIGIN, "https://sitio-malicioso.example")
						.with(admin()).with(csrf()))
				.andExpect(status().isForbidden());
	}

	@Test
	void answersNotFoundWhenEditingAMissingCase() throws Exception {
		mockMvc.perform(json(put("/api/admin/cases/no-existe"), body("Nada", null)).with(admin()).with(csrf()))
				.andExpect(status().isNotFound());
	}

}
