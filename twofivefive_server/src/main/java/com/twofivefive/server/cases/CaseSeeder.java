package com.twofivefive.server.cases;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

@Component
public class CaseSeeder implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(CaseSeeder.class);
	private static final String SEED_FILE = "seed/case-studies.json";

	private final CaseStudyService service;
	private final JsonMapper jsonMapper;
	private final boolean enabled;

	public CaseSeeder(CaseStudyService service, JsonMapper jsonMapper, @Value("${app.seed.enabled:true}") boolean enabled) {
		this.service = service;
		this.jsonMapper = jsonMapper;
		this.enabled = enabled;
	}

	@Override
	public void run(ApplicationArguments args) throws IOException {
		if (!enabled || !service.isEmpty()) {
			return;
		}
		try (InputStream input = new ClassPathResource(SEED_FILE).getInputStream()) {
			List<CaseStudyRequest> cases = jsonMapper.readValue(input, new TypeReference<>() {
			});
			cases.forEach(service::create);
			log.info("Seeded {} case studies", cases.size());
		}
	}

}
