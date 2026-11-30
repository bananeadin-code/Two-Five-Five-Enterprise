package com.twofivefive.server.covers;

import java.nio.file.Path;
import org.springframework.http.MediaType;

public record StoredCover(Path path, MediaType mediaType) {
}
