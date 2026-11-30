package com.twofivefive.server.covers;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.HexFormat;
import java.util.Optional;
import java.security.SecureRandom;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class CoverStorage {

	public static final String PUBLIC_PATH = "/api/covers/";

	private static final Logger log = LoggerFactory.getLogger(CoverStorage.class);
	private static final Pattern FILE_NAME = Pattern.compile("^[0-9a-f]{32}\\.(png|jpg|webp)$");
	private static final SecureRandom RANDOM = new SecureRandom();

	private final Path root;
	private final long maxBytes;

	public CoverStorage(CoverProperties properties) {
		this.root = Path.of(properties.dir()).toAbsolutePath().normalize();
		this.maxBytes = properties.maxSize().toBytes();
	}

	public static String publicUrl(String fileName) {
		return fileName == null ? null : PUBLIC_PATH + fileName;
	}

	public String store(byte[] image) {
		if (image.length == 0 || image.length > maxBytes) {
			throw new InvalidImageException("Image is empty or too large");
		}
		ImageType type = ImageType.detect(image)
				.orElseThrow(() -> new InvalidImageException("Unsupported image format"));
		byte[] id = new byte[16];
		RANDOM.nextBytes(id);
		String fileName = HexFormat.of().formatHex(id) + "." + type.extension();
		try {
			Files.createDirectories(root);
			Files.write(root.resolve(fileName), image, StandardOpenOption.CREATE_NEW);
		}
		catch (IOException exception) {
			throw new UncheckedIOException("Could not store the cover", exception);
		}
		return fileName;
	}

	public Optional<StoredCover> load(String fileName) {
		Matcher matcher = FILE_NAME.matcher(fileName);
		if (!matcher.matches()) {
			return Optional.empty();
		}
		Path path = root.resolve(fileName);
		if (!Files.isRegularFile(path)) {
			return Optional.empty();
		}
		return ImageType.fromExtension(matcher.group(1)).map(type -> new StoredCover(path, type.mediaType()));
	}

	public void delete(String fileName) {
		if (fileName == null || !FILE_NAME.matcher(fileName).matches()) {
			return;
		}
		try {
			Files.deleteIfExists(root.resolve(fileName));
		}
		catch (IOException exception) {
			log.warn("Could not delete cover {}: {}", fileName, exception.getClass().getSimpleName());
		}
	}

}
