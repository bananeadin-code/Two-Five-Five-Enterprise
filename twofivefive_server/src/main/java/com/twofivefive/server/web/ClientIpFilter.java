package com.twofivefive.server.web;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Optional;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
public class ClientIpFilter extends OncePerRequestFilter {

	private static final Pattern IPV4 = Pattern.compile("^\\d{1,3}(\\.\\d{1,3}){3}$");
	private static final Pattern IPV6 = Pattern.compile("^[0-9a-fA-F:]{2,39}$");

	private final String header;

	public ClientIpFilter(@Value("${app.proxy.client-ip-header:}") String header) {
		this.header = header;
	}

	@Override
	protected boolean shouldNotFilter(HttpServletRequest request) {
		return header.isBlank();
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
			throws ServletException, IOException {
		Optional<String> clientIp = viewerIp(request.getHeader(header));
		if (clientIp.isEmpty()) {
			chain.doFilter(request, response);
			return;
		}
		String ip = clientIp.get();
		chain.doFilter(new HttpServletRequestWrapper(request) {
			@Override
			public String getRemoteAddr() {
				return ip;
			}

			@Override
			public String getRemoteHost() {
				return ip;
			}
		}, response);
	}

	static Optional<String> viewerIp(String value) {
		if (value == null || value.isBlank()) {
			return Optional.empty();
		}
		String trimmed = value.trim();
		int portSeparator = trimmed.lastIndexOf(':');
		String address = portSeparator > 0 ? trimmed.substring(0, portSeparator) : trimmed;
		if (address.startsWith("[") && address.endsWith("]")) {
			address = address.substring(1, address.length() - 1);
		}
		return IPV4.matcher(address).matches() || (address.contains(":") && IPV6.matcher(address).matches())
				? Optional.of(address)
				: Optional.empty();
	}

}
