package com.twofivefive.server.contact;

import com.twofivefive.server.mail.EmailMessage;
import com.twofivefive.server.mail.EmailSender;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ContactService {

	private static final String NOT_PROVIDED = "No indicado";

	private final EmailSender emailSender;

	public ContactService(EmailSender emailSender) {
		this.emailSender = emailSender;
	}

	public void send(ContactRequest request) {
		String subject = "Nuevo contacto desde el sitio: " + singleLine(request.name());
		emailSender.send(new EmailMessage(subject, body(request), request.email().trim()));
	}

	private String body(ContactRequest request) {
		return String.join("\n",
				"Nombre: " + singleLine(request.name()),
				"Correo: " + request.email().trim(),
				"Empresa: " + orDefault(request.company()),
				"Servicios: " + services(request),
				"Presupuesto: " + budget(request),
				"",
				"Mensaje:",
				request.message().trim());
	}

	private static String services(ContactRequest request) {
		List<String> labels = request.serviceLabels();
		boolean labelsMatch = labels != null && labels.size() == request.services().size();
		List<String> shown = labelsMatch ? labels : request.services();
		return shown.isEmpty()
				? NOT_PROVIDED
				: String.join(", ", shown.stream().map(ContactService::singleLine).toList());
	}

	private static String budget(ContactRequest request) {
		if (request.budget() == null || request.budget().isBlank()) {
			return NOT_PROVIDED;
		}
		return orDefault(request.budgetLabel() != null ? request.budgetLabel() : request.budget());
	}

	static String singleLine(String value) {
		return value.replaceAll("[\\r\\n]+", " ").trim();
	}

	private static String orDefault(String value) {
		return value == null || value.isBlank() ? NOT_PROVIDED : singleLine(value);
	}

}
