package com.twofivefive.server.security;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

@Component
public class LoginThrottle {

	private static final int PRUNE_THRESHOLD = 10_000;

	private final LoginProperties properties;
	private final Clock clock;
	private final Map<String, Attempts> attempts = new ConcurrentHashMap<>();

	@Autowired
	public LoginThrottle(LoginProperties properties) {
		this(properties, Clock.systemUTC());
	}

	LoginThrottle(LoginProperties properties, Clock clock) {
		this.properties = properties;
		this.clock = clock;
	}

	public Optional<Duration> lockRemaining(String key) {
		Attempts current = attempts.get(key);
		Instant now = clock.instant();
		if (current == null || current.lockedUntil() == null || !now.isBefore(current.lockedUntil())) {
			return Optional.empty();
		}
		return Optional.of(Duration.between(now, current.lockedUntil()));
	}

	public void recordFailure(String key) {
		Instant now = clock.instant();
		pruneIfNeeded(now);
		attempts.compute(key, (ignored, current) -> {
			Attempts fresh = current == null || current.isExpired(now, properties.lockDuration())
					? new Attempts(now, 0, null)
					: current;
			int failures = fresh.failures() + 1;
			Instant lockedUntil = failures >= properties.maxAttempts() ? now.plus(properties.lockDuration()) : null;
			return new Attempts(fresh.windowStart(), failures, lockedUntil);
		});
	}

	public void reset(String key) {
		attempts.remove(key);
	}

	private void pruneIfNeeded(Instant now) {
		if (attempts.size() > PRUNE_THRESHOLD) {
			attempts.values().removeIf(entry -> entry.isExpired(now, properties.lockDuration()));
		}
	}

	private record Attempts(Instant windowStart, int failures, Instant lockedUntil) {

		boolean isExpired(Instant now, Duration window) {
			Instant end = lockedUntil != null ? lockedUntil : windowStart.plus(window);
			return !now.isBefore(end);
		}

	}

}
