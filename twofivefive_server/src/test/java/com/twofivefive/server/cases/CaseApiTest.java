package com.twofivefive.server.cases;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class CaseApiTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void listsTheSeededCasesNewestFirstInTheClientShape() throws Exception {
		mockMvc.perform(get("/api/cases"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(4)))
				.andExpect(jsonPath("$[*].slug").value(contains(
						"sistema-bom-manufacturera", "kasea-store", "empresa-de-bienes-pos", "proyecto-04")))
				.andExpect(jsonPath("$[0].title").value("Sistema BOM y de compras."))
				.andExpect(jsonPath("$[0].year").value(2026))
				.andExpect(jsonPath("$[0].category").value("desarrollo"))
				.andExpect(jsonPath("$[0].domain").value(nullValue()))
				.andExpect(jsonPath("$[0].cover").value(nullValue()))
				.andExpect(jsonPath("$[0].featured").value(true))
				.andExpect(jsonPath("$[0].stack").value(contains("React", "TypeScript", "Node.js", "MongoDB")))
				.andExpect(jsonPath("$[0].id").doesNotExist());
	}

	@Test
	void showsASingleCaseBySlug() throws Exception {
		mockMvc.perform(get("/api/cases/kasea-store"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.title").value("Kasea Store"))
				.andExpect(jsonPath("$.domain").value("kasea.es"))
				.andExpect(jsonPath("$.category").value("cloud"));
	}

	@Test
	void answersNotFoundForAnUnknownSlug() throws Exception {
		mockMvc.perform(get("/api/cases/no-existe"))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.error").value("not_found"));
	}

	@Test
	void doesNotAllowWritingThroughThePublicApi() throws Exception {
		mockMvc.perform(post("/api/cases").contentType(MediaType.APPLICATION_JSON).content("{}"))
				.andExpect(status().isForbidden());
	}

	@Test
	void answersNotFoundForCoversThatDoNotExistOrLookSuspicious() throws Exception {
		mockMvc.perform(get("/api/covers/00000000000000000000000000000000.png")).andExpect(status().isNotFound());
		mockMvc.perform(get("/api/covers/..%2F..%2Fpom.xml")).andExpect(status().is4xxClientError());
	}

}
