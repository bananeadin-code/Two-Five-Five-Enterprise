package com.twofivefive.server.web;

import com.twofivefive.server.cases.CaseNotFoundException;
import com.twofivefive.server.cases.InvalidSlugException;
import com.twofivefive.server.covers.InvalidImageException;
import com.twofivefive.server.mail.EmailDeliveryException;
import java.util.List;
import java.util.Map;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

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

	@ExceptionHandler(CaseNotFoundException.class)
	ResponseEntity<Map<String, Object>> caseNotFound() {
		return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", "not_found"));
	}

	@ExceptionHandler(InvalidSlugException.class)
	ResponseEntity<Map<String, Object>> invalidSlug(InvalidSlugException exception) {
		return exception.isTaken()
				? ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "slug_taken"))
				: ResponseEntity.badRequest().body(Map.of("error", "invalid_request", "fields", List.of("slug")));
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	ResponseEntity<Map<String, Object>> conflictingData() {
		return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "slug_taken"));
	}

	@ExceptionHandler(InvalidImageException.class)
	ResponseEntity<Map<String, Object>> invalidImage() {
		return ResponseEntity.badRequest().body(Map.of("error", "invalid_image"));
	}

	@ExceptionHandler(MaxUploadSizeExceededException.class)
	ResponseEntity<Map<String, Object>> imageTooLarge() {
		return ResponseEntity.status(HttpStatus.CONTENT_TOO_LARGE).body(Map.of("error", "invalid_image"));
	}

	@ExceptionHandler({MissingServletRequestPartException.class, MultipartException.class})
	ResponseEntity<Map<String, Object>> missingImage() {
		return ResponseEntity.badRequest().body(Map.of("error", "invalid_image"));
	}

}
