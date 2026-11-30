package com.twofivefive.server.covers;

import java.time.Duration;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/covers")
public class CoverController {

	private static final CacheControl LONG_LIVED = CacheControl.maxAge(Duration.ofDays(365)).cachePublic().immutable();

	private final CoverStorage storage;

	public CoverController(CoverStorage storage) {
		this.storage = storage;
	}

	@GetMapping("/{fileName}")
	public ResponseEntity<Resource> show(@PathVariable String fileName) {
		return storage.load(fileName)
				.<ResponseEntity<Resource>>map(cover -> ResponseEntity.ok()
						.contentType(cover.mediaType())
						.cacheControl(LONG_LIVED)
						.header("Content-Security-Policy", "default-src 'none'")
						.body(new FileSystemResource(cover.path())))
				.orElseGet(() -> ResponseEntity.notFound().build());
	}

}
