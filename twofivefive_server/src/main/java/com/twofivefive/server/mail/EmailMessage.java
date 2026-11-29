package com.twofivefive.server.mail;

public record EmailMessage(String subject, String text, String replyTo) {
}
