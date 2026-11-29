package com.twofivefive.server.contact;

import static org.assertj.core.api.Assertions.assertThat;

import com.twofivefive.server.mail.EmailMessage;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

class ContactServiceTest {

	private static final String MESSAGE = "Necesitamos un sistema de inventario para nuestras tiendas.";

	private final List<EmailMessage> sent = new ArrayList<>();
	private final ContactService service = new ContactService(sent::add);

	@Test
	void keepsTheSubjectOnASingleLine() {
		service.send(new ContactRequest(
				List.of(), null, null, null, "Ana\r\nBcc: otro@example.com", "ana@empresa.com", "  ", MESSAGE));

		EmailMessage message = sent.getFirst();
		assertThat(message.subject()).doesNotContain("\n", "\r");
		assertThat(message.text())
				.contains("Servicios: No indicado")
				.contains("Presupuesto: No indicado")
				.contains("Empresa: No indicado");
	}

	@Test
	void showsTheHumanLabelsWhenTheyArriveComplete() {
		service.send(new ContactRequest(
				List.of("infraestructura", "ci-cd"),
				List.of("Infraestructura en la nube", "Contenedores y CI/CD"),
				"40k-90k", "$40,000 a $90,000 MXN",
				"Ana", "ana@empresa.com", null, MESSAGE));

		assertThat(sent.getFirst().text())
				.contains("Servicios: Infraestructura en la nube, Contenedores y CI/CD")
				.contains("Presupuesto: $40,000 a $90,000 MXN");
	}

	@Test
	void fallsBackToTheIdsWhenLabelsAreMissingOrIncomplete() {
		service.send(new ContactRequest(
				List.of("infraestructura", "ci-cd"), List.of("Solo una"),
				"40k-90k", null,
				"Ana", "ana@empresa.com", null, MESSAGE));

		assertThat(sent.getFirst().text())
				.contains("Servicios: infraestructura, ci-cd")
				.contains("Presupuesto: 40k-90k");
	}

	@Test
	void keepsLabelsOnASingleLine() {
		service.send(new ContactRequest(
				List.of("otro"), List.of("Otro\r\nBcc: x@example.com"),
				null, null,
				"Ana", "ana@empresa.com", null, MESSAGE));

		assertThat(sent.getFirst().text()).contains("Servicios: Otro Bcc: x@example.com");
	}

}
