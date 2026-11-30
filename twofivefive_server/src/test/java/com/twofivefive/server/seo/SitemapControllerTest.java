package com.twofivefive.server.seo;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest(properties = "app.site.url=https://example.test/")
@AutoConfigureMockMvc
class SitemapControllerTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void listsThePublicPagesAndEveryCase() throws Exception {
		mockMvc.perform(get("/sitemap.xml"))
				.andExpect(status().isOk())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_XML))
				.andExpect(content().string(containsString("<loc>https://example.test/</loc>")))
				.andExpect(content().string(containsString("<loc>https://example.test/servicios</loc>")))
				.andExpect(content().string(containsString("<loc>https://example.test/privacidad</loc>")))
				.andExpect(content().string(containsString("<loc>https://example.test/casos/kasea-store</loc>")))
				.andExpect(content().string(not(containsString("/admin"))));
	}

}
