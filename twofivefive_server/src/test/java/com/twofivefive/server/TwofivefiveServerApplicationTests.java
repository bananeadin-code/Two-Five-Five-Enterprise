package com.twofivefive.server;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
		"app.mail.resend-api-key=test-key",
		"app.mail.to=equipo@example.com",
})
class TwofivefiveServerApplicationTests {

	@Test
	void contextLoads() {
	}

}
