package com.twofivefive.server.contact;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.twofivefive.server.mail.EmailDeliveryException;
import com.twofivefive.server.mail.EmailMessage;
import com.twofivefive.server.mail.EmailSender;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@SpringBootTest(properties = {
		"app.mail.resend-api-key=test-key",
		"app.mail.to=equipo@example.com",
		"app.cors.allowed-origins=https://twofivefive.example",
		"app.rate-limit.max-requests=3",
		"app.rate-limit.window=10m",
})
@AutoConfigureMockMvc
class ContactControllerTest {

	private static final String VALID_BODY = """
			{
			  "services": ["web-apps", "otro"],
			  "serviceLabels": ["Sitios y aplicaciones web", "Otro"],
			  "budget": "menos-20k",
			  "budgetLabel": "Menos de $20,000 MXN",
			  "name": "Ana López",
			  "email": "ana@empresa.com",
			  "company": null,
			  "message": "Necesitamos un sistema de inventario para nuestras tiendas."
			}
			""";

	@Autowired
	private MockMvc mockMvc;

	@MockitoBean
	private EmailSender emailSender;

	private static MockHttpServletRequestBuilder contact(String body, String ip) {
		return post("/api/contact")
				.contentType(MediaType.APPLICATION_JSON)
				.content(body)
				.with(request -> {
					request.setRemoteAddr(ip);
					return request;
				});
	}

	@Test
	void sendsAValidMessageWithTheVisitorAsReplyTo() throws Exception {
		mockMvc.perform(contact(VALID_BODY, "10.0.0.1"))
				.andExpect(status().isAccepted())
				.andExpect(header().string("X-Content-Type-Options", "nosniff"));

		ArgumentCaptor<EmailMessage> sent = ArgumentCaptor.forClass(EmailMessage.class);
		verify(emailSender).send(sent.capture());
		assertThat(sent.getValue().replyTo()).isEqualTo("ana@empresa.com");
		assertThat(sent.getValue().subject()).contains("Ana López");
		assertThat(sent.getValue().text())
				.contains("Servicios: Sitios y aplicaciones web, Otro")
				.contains("Presupuesto: Menos de $20,000 MXN")
				.contains("Empresa: No indicado")
				.contains("inventario");
	}

	@Test
	void rejectsInvalidFieldsWithoutSendingAnything() throws Exception {
		String invalid = """
				{ "services": [], "name": "", "email": "no-es-correo", "message": "corto" }
				""";

		mockMvc.perform(contact(invalid, "10.0.0.2"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.error").value("invalid_request"))
				.andExpect(jsonPath("$.fields").value(contains("email", "message", "name")));

		verify(emailSender, never()).send(any());
	}

	@Test
	void rejectsOptionIdsOutsideTheAllowedFormat() throws Exception {
		String injected = VALID_BODY.replace("\"web-apps\"", "\"<script>\"");

		mockMvc.perform(contact(injected, "10.0.0.3"))
				.andExpect(status().isBadRequest());
	}

	@Test
	void rejectsOversizedLabels() throws Exception {
		String oversized = VALID_BODY.replace("\"Otro\"", "\"" + "x".repeat(81) + "\"");

		mockMvc.perform(contact(oversized, "10.0.0.8"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.fields").value(contains("serviceLabels[1]")));
	}

	@Test
	void rejectsMalformedJson() throws Exception {
		mockMvc.perform(contact("{ no es json", "10.0.0.4"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.error").value("invalid_request"));
	}

	@Test
	void reportsAGenericErrorWhenTheEmailProviderFails() throws Exception {
		doThrow(new EmailDeliveryException("down", null)).when(emailSender).send(any());

		mockMvc.perform(contact(VALID_BODY, "10.0.0.5"))
				.andExpect(status().isBadGateway())
				.andExpect(jsonPath("$.error").value("delivery_failed"));
	}

	@Test
	void limitsRepeatedSubmissionsFromTheSameAddress() throws Exception {
		for (int attempt = 0; attempt < 3; attempt++) {
			mockMvc.perform(contact(VALID_BODY, "10.0.0.6")).andExpect(status().isAccepted());
		}

		mockMvc.perform(contact(VALID_BODY, "10.0.0.6"))
				.andExpect(status().isTooManyRequests())
				.andExpect(header().exists(HttpHeaders.RETRY_AFTER));

		mockMvc.perform(contact(VALID_BODY, "10.0.0.7")).andExpect(status().isAccepted());
	}

	@Test
	void allowsCrossOriginRequestsOnlyFromConfiguredOrigins() throws Exception {
		mockMvc.perform(options("/api/contact")
						.header(HttpHeaders.ORIGIN, "https://twofivefive.example")
						.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
				.andExpect(status().isOk())
				.andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "https://twofivefive.example"));

		mockMvc.perform(options("/api/contact")
						.header(HttpHeaders.ORIGIN, "https://sitio-malicioso.example")
						.header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
				.andExpect(status().isForbidden());
	}

}
