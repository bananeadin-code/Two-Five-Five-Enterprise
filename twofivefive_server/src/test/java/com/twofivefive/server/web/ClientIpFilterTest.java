package com.twofivefive.server.web;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.twofivefive.server.mail.EmailSender;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = {
		"app.proxy.client-ip-header=CloudFront-Viewer-Address",
		"app.rate-limit.max-requests=1",
})
@AutoConfigureMockMvc
class ClientIpFilterTest {

	private static final String BODY = """
			{ "services": [], "name": "Ana", "email": "ana@empresa.com",
			  "message": "Necesitamos un sistema de inventario para nuestras tiendas." }
			""";

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private EmailSender emailSender;

	private static MockHttpServletRequestBuilder contactFrom(String viewerAddress) {
		MockHttpServletRequestBuilder request = post("/api/contact")
				.contentType(MediaType.APPLICATION_JSON)
				.content(BODY)
				.with(servlet -> {
					servlet.setRemoteAddr("127.0.0.1");
					return servlet;
				});
		return viewerAddress == null ? request : request.header("CloudFront-Viewer-Address", viewerAddress);
	}

	@Test
	void readsTheViewerAddressWithoutItsPort() {
		assertThat(ClientIpFilter.viewerIp("198.51.100.10:46532")).contains("198.51.100.10");
		assertThat(ClientIpFilter.viewerIp("2001:db8:85a3::8a2e:370:7334:443")).contains("2001:db8:85a3::8a2e:370:7334");
		assertThat(ClientIpFilter.viewerIp("[2001:db8::1]:443")).contains("2001:db8::1");
	}

	@Test
	void ignoresMissingOrMalformedValues() {
		assertThat(ClientIpFilter.viewerIp(null)).isEmpty();
		assertThat(ClientIpFilter.viewerIp("  ")).isEmpty();
		assertThat(ClientIpFilter.viewerIp("<script>:80")).isEmpty();
		assertThat(ClientIpFilter.viewerIp("evil.example.com:443")).isEmpty();
	}

	@Test
	void limitsEachVisitorSeparatelyBehindTheProxy() throws Exception {
		mockMvc.perform(contactFrom("198.51.100.10:1111")).andExpect(status().isAccepted());
		mockMvc.perform(contactFrom("198.51.100.20:2222")).andExpect(status().isAccepted());

		mockMvc.perform(contactFrom("198.51.100.10:3333")).andExpect(status().isTooManyRequests());
	}

	@Test
	void fallsBackToTheConnectionAddressWithoutAValidHeader() throws Exception {
		mockMvc.perform(contactFrom(null)).andExpect(status().isAccepted());

		mockMvc.perform(contactFrom("no-es-una-ip")).andExpect(status().isTooManyRequests());
	}

}
