package com.twofivefive.server.web;

import com.twofivefive.server.mail.EmailDeliveryException;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

	@ExceptionHandler(MethodArgumentNotValidException.class)
	ResponseEntity<Map<String, Object>> invalidFields(MethodArgumentNotValidException exception) {
		List<String> fields = exception.getBindingResult().getFieldErrors().stream()
				.map(FieldError::getField)
				.distinct()
				.sorted()
				.toList();
		return ResponseEntity.badRequest().body(Map.of("error", "invalid_request", "fields", fields));
	}

	@ExceptionHandler(HttpMessageNotReadableException.class)
	ResponseEntity<Map<String, Object>> unreadableBody() {
		return ResponseEntity.badRequest().body(Map.of("error", "invalid_request"));
	}

	@ExceptionHandler(EmailDeliveryException.class)
	ResponseEntity<Map<String, Object>> deliveryFailed() {
		return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of("error", "delivery_failed"));
	}

}
