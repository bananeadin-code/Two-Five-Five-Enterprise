package com.twofivefive.server.cases;

public class CaseNotFoundException extends RuntimeException {

	public CaseNotFoundException() {
		super("Case study not found");
	}

}
