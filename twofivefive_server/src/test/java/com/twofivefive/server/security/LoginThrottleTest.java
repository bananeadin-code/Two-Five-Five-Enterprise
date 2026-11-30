package com.twofivefive.server.security;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class LoginThrottleTest {

	private static final LoginProperties PROPERTIES = new LoginProperties(3, Duration.ofMinutes(15), true);

	private Instant now = Instant.parse("2026-01-01T00:00:00Z");

	private final LoginThrottle throttle = new LoginThrottle(PROPERTIES, new Clock() {
		@Override
		public ZoneId getZone() {
			return ZoneOffset.UTC;
		}

		@Override
		public Clock withZone(ZoneId zone) {
			return this;
		}

		@Override
		public Instant instant() {
			return now;
		}
	});

	@Test
	void locksOnlyAfterTheConfiguredNumberOfFailures() {
		throttle.recordFailure("ip");
		throttle.recordFailure("ip");
		assertThat(throttle.lockRemaining("ip")).isEmpty();

		throttle.recordFailure("ip");
		assertThat(throttle.lockRemaining("ip")).contains(Duration.ofMinutes(15));
	}

	@Test
	void unlocksWhenTheLockExpires() {
		for (int attempt = 0; attempt < 3; attempt++) {
			throttle.recordFailure("ip");
		}
		now = now.plus(Duration.ofMinutes(15));

		assertThat(throttle.lockRemaining("ip")).isEmpty();
		throttle.recordFailure("ip");
		assertThat(throttle.lockRemaining("ip")).isEmpty();
	}

	@Test
	void forgetsOldFailuresOutsideTheWindow() {
		throttle.recordFailure("ip");
		throttle.recordFailure("ip");
		now = now.plus(Duration.ofMinutes(16));
		throttle.recordFailure("ip");

		assertThat(throttle.lockRemaining("ip")).isEmpty();
	}

	@Test
	void aSuccessfulLoginClearsTheCounter() {
		throttle.recordFailure("ip");
		throttle.recordFailure("ip");
		throttle.reset("ip");
		throttle.recordFailure("ip");

		assertThat(throttle.lockRemaining("ip")).isEmpty();
	}

	@Test
	void keepsAddressesIndependent() {
		for (int attempt = 0; attempt < 3; attempt++) {
			throttle.recordFailure("a");
		}

		assertThat(throttle.lockRemaining("b")).isEmpty();
	}

}
