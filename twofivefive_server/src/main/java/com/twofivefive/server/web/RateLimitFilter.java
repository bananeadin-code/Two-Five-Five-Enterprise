package com.twofivefive.server.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Clock;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class RateLimitFilter extends OncePerRequestFilter {

	private static final String LIMITED_PATH = "/api/contact";
	private static final int PRUNE_THRESHOLD = 10_000;

	private final RateLimitProperties properties;
	private final Clock clock;
	private final Map<String, Window> windows = new ConcurrentHashMap<>();

	@Autowired
	public RateLimitFilter(RateLimitProperties properties) {
		this(properties, Clock.systemUTC());
	}

	RateLimitFilter(RateLimitProperties properties, Clock clock) {
		this.properties = properties;
		this.clock = clock;
	}

	@Override
	protected boolean shouldNotFilter(HttpServletRequest request) {
		return !(HttpMethod.POST.matches(request.getMethod()) && LIMITED_PATH.equals(request.getRequestURI()));
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {
		Instant now = clock.instant();
		pruneIfNeeded(now);
		Window window = windows.compute(request.getRemoteAddr(), (ip, current) ->
				current == null || current.isExpired(now, properties) ? new Window(now, 1) : current.increment());

		if (window.count() > properties.maxRequests()) {
			long retryAfter = Math.max(1, properties.window().minusMillis(now.toEpochMilli() - window.start().toEpochMilli()).toSeconds());
			response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
			response.setHeader(HttpHeaders.RETRY_AFTER, Long.toString(retryAfter));
			response.setContentType(MediaType.APPLICATION_JSON_VALUE);
			response.getWriter().write("{\"error\":\"too_many_requests\"}");
			return;
		}
		chain.doFilter(request, response);
	}

	private void pruneIfNeeded(Instant now) {
		if (windows.size() > PRUNE_THRESHOLD) {
			windows.values().removeIf(window -> window.isExpired(now, properties));
		}
	}

	private record Window(Instant start, int count) {

		Window increment() {
			return new Window(start, count + 1);
		}

		boolean isExpired(Instant now, RateLimitProperties properties) {
			return !now.isBefore(start.plus(properties.window()));
		}

	}

}
