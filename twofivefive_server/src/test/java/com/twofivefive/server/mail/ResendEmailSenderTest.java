package com.twofivefive.server.mail;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

class ResendEmailSenderTest {

	private static final MailProperties PROPERTIES = new MailProperties(
			"test-key", "https://api.resend.com", "Two Five Five <onboarding@resend.dev>", "equipo@example.com");

	private MockRestServiceServer server;
	private ResendEmailSender sender;

	@BeforeEach
	void setUp() {
		RestClient.Builder builder = RestClient.builder()
				.baseUrl(PROPERTIES.resendBaseUrl())
				.defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + PROPERTIES.resendApiKey());
		server = MockRestServiceServer.bindTo(builder).build();
		sender = new ResendEmailSender(builder.build(), PROPERTIES);
	}

	@Test
	void postsTheMessageToResendWithTheConfiguredAddresses() {
		server.expect(requestTo("https://api.resend.com/emails"))
				.andExpect(method(HttpMethod.POST))
				.andExpect(header(HttpHeaders.AUTHORIZATION, "Bearer test-key"))
				.andExpect(jsonPath("$.from").value(PROPERTIES.from()))
				.andExpect(jsonPath("$.to[0]").value("equipo@example.com"))
				.andExpect(jsonPath("$.reply_to").value("ana@empresa.com"))
				.andExpect(jsonPath("$.subject").value("Asunto"))
				.andExpect(jsonPath("$.text").value("Cuerpo"))
				.andRespond(withSuccess("{\"id\":\"email_123\"}", MediaType.APPLICATION_JSON));

		sender.send(new EmailMessage("Asunto", "Cuerpo", "ana@empresa.com"));

		server.verify();
	}

	@Test
	void wrapsProviderFailuresInADeliveryException() {
		server.expect(requestTo("https://api.resend.com/emails")).andRespond(withServerError());

		assertThatThrownBy(() -> sender.send(new EmailMessage("Asunto", "Cuerpo", "ana@empresa.com")))
				.isInstanceOf(EmailDeliveryException.class);
	}

}
