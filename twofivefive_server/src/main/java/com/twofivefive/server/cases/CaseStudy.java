package com.twofivefive.server.cases;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "case_studies")
public class CaseStudy {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, unique = true, length = 80)
	private String slug;

	@Column(nullable = false, length = 120)
	private String title;

	@Column(nullable = false, length = 120)
	private String client;

	@Column(name = "case_year", nullable = false, columnDefinition = "SMALLINT")
	private int year;

	@Column(nullable = false, length = 20)
	private String category;

	@Column(length = 120)
	private String domain;

	@Column(nullable = false, length = 300)
	private String summary;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String challenge;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String solution;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String result;

	@ElementCollection(fetch = FetchType.EAGER)
	@CollectionTable(name = "case_study_stack", joinColumns = @JoinColumn(name = "case_study_id"))
	@OrderColumn(name = "position")
	@Column(name = "technology", nullable = false, length = 40)
	private List<String> stack = new ArrayList<>();

	@Column(nullable = false)
	private boolean featured;

	@Column(length = 64)
	private String cover;

	protected CaseStudy() {
	}

	CaseStudy(String slug) {
		this.slug = slug;
	}

	void apply(CaseStudyRequest request) {
		title = request.title().trim();
		client = request.client().trim();
		year = request.year();
		category = request.category();
		domain = blankToNull(request.domain());
		summary = request.summary().trim();
		challenge = request.challenge().trim();
		solution = request.solution().trim();
		result = request.result().trim();
		stack.clear();
		request.stack().stream().map(String::trim).distinct().forEach(stack::add);
		featured = request.featured();
	}

	private static String blankToNull(String value) {
		return value == null || value.isBlank() ? null : value.trim();
	}

	public Long getId() {
		return id;
	}

	public String getSlug() {
		return slug;
	}

	void setSlug(String slug) {
		this.slug = slug;
	}

	public String getTitle() {
		return title;
	}

	public String getClient() {
		return client;
	}

	public int getYear() {
		return year;
	}

	public String getCategory() {
		return category;
	}

	public String getDomain() {
		return domain;
	}

	public String getSummary() {
		return summary;
	}

	public String getChallenge() {
		return challenge;
	}

	public String getSolution() {
		return solution;
	}

	public String getResult() {
		return result;
	}

	public List<String> getStack() {
		return List.copyOf(stack);
	}

	public boolean isFeatured() {
		return featured;
	}

	public String getCover() {
		return cover;
	}

	void setCover(String cover) {
		this.cover = cover;
	}

}
