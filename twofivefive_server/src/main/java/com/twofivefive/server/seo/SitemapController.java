package com.twofivefive.server.seo;

import com.twofivefive.server.cases.CaseStudyResponse;
import com.twofivefive.server.cases.CaseStudyService;
import java.util.List;
import java.util.stream.Stream;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.HtmlUtils;

@RestController
public class SitemapController {

	private static final List<String> PAGES = List.of(
			"/", "/servicios", "/casos", "/proceso", "/nosotros", "/contacto", "/privacidad");

	private final CaseStudyService cases;
	private final String siteUrl;

	public SitemapController(CaseStudyService cases, @Value("${app.site.url}") String siteUrl) {
		this.cases = cases;
		this.siteUrl = siteUrl.replaceAll("/+$", "");
	}

	@GetMapping(value = "/sitemap.xml", produces = MediaType.APPLICATION_XML_VALUE)
	public String sitemap() {
		Stream<String> casePaths = cases.list().stream().map(CaseStudyResponse::slug).map(slug -> "/casos/" + slug);
		StringBuilder xml = new StringBuilder()
				.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n")
				.append("<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n");
		Stream.concat(PAGES.stream(), casePaths).forEach(path -> xml
				.append("  <url><loc>")
				.append(HtmlUtils.htmlEscape(siteUrl + path))
				.append("</loc></url>\n"));
		return xml.append("</urlset>\n").toString();
	}

}
