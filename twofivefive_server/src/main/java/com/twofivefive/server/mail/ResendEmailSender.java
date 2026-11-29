package com.twofivefive.server.mail;

import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

@Component
public class ResendEmailSender implements EmailSender {

	private static final Logger log = LoggerFactory.getLogger(ResendEmailSender.class);

	private final RestClient resendRestClient;
	private final MailProperties properties;

	public ResendEmailSender(RestClient resendRestClient, MailProperties properties) {
		this.resendRestClient = resendRestClient;
		this.properties = properties;
	}

	@Override
	public void send(EmailMessage message) {
		Map<String, Object> payload = Map.of(
				"from", properties.from(),
				"to", List.of(properties.to()),
				"subject", message.subject(),
				"text", message.text(),
				"reply_to", message.replyTo());
		try {
			resendRestClient.post()
					.uri("/emails")
					.contentType(MediaType.APPLICATION_JSON)
					.body(payload)
					.retrieve()
					.toBodilessEntity();
		}
		catch (RestClientException exception) {
			log.warn("Resend rejected the contact email: {}", exception.getClass().getSimpleName());
			throw new EmailDeliveryException("Could not deliver the contact email", exception);
		}
	}

}
