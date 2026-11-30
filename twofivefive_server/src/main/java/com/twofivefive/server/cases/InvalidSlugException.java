package com.twofivefive.server.cases;

public class InvalidSlugException extends RuntimeException {

	private final boolean taken;

	private InvalidSlugException(String message, boolean taken) {
		super(message);
		this.taken = taken;
	}

	static InvalidSlugException taken() {
		return new InvalidSlugException("Slug already in use", true);
	}

	static InvalidSlugException empty() {
		return new InvalidSlugException("Slug could not be generated", false);
	}

	public boolean isTaken() {
		return taken;
	}

}
