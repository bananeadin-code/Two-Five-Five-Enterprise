package com.twofivefive.server.covers;

import java.util.Arrays;
import java.util.Optional;
import org.springframework.http.MediaType;

enum ImageType {

	PNG("png", MediaType.IMAGE_PNG),
	JPEG("jpg", MediaType.IMAGE_JPEG),
	WEBP("webp", MediaType.parseMediaType("image/webp"));

	private static final byte[] PNG_SIGNATURE = {(byte) 0x89, 'P', 'N', 'G', '\r', '\n', 0x1A, '\n'};
	private static final byte[] JPEG_SIGNATURE = {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF};
	private static final byte[] RIFF = {'R', 'I', 'F', 'F'};
	private static final byte[] WEBP_MARKER = {'W', 'E', 'B', 'P'};

	private final String extension;
	private final MediaType mediaType;

	ImageType(String extension, MediaType mediaType) {
		this.extension = extension;
		this.mediaType = mediaType;
	}

	String extension() {
		return extension;
	}

	MediaType mediaType() {
		return mediaType;
	}

	static Optional<ImageType> detect(byte[] bytes) {
		if (startsWith(bytes, 0, PNG_SIGNATURE)) {
			return Optional.of(PNG);
		}
		if (startsWith(bytes, 0, JPEG_SIGNATURE)) {
			return Optional.of(JPEG);
		}
		if (startsWith(bytes, 0, RIFF) && startsWith(bytes, 8, WEBP_MARKER)) {
			return Optional.of(WEBP);
		}
		return Optional.empty();
	}

	static Optional<ImageType> fromExtension(String extension) {
		return Arrays.stream(values()).filter(type -> type.extension.equals(extension)).findFirst();
	}

	private static boolean startsWith(byte[] bytes, int offset, byte[] prefix) {
		if (bytes.length < offset + prefix.length) {
			return false;
		}
		for (int index = 0; index < prefix.length; index++) {
			if (bytes[offset + index] != prefix[index]) {
				return false;
			}
		}
		return true;
	}

}
