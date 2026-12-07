package com.kabilan.portfolio.controller;

import com.kabilan.portfolio.model.ContactRequest;
import com.kabilan.portfolio.model.ContactResponse;
import com.kabilan.portfolio.model.PortfolioResponse;
import com.kabilan.portfolio.model.PortfolioResponse.ProjectItem;
import com.kabilan.portfolio.service.ContactService;
import com.kabilan.portfolio.service.PortfolioService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class PortfolioController {

    private final PortfolioService portfolioService;
    private final ContactService contactService;

    public PortfolioController(PortfolioService portfolioService, ContactService contactService) {
        this.portfolioService = portfolioService;
        this.contactService = contactService;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP", "service", "kabilan-portfolio-backend");
    }

    @GetMapping("/portfolio")
    public PortfolioResponse getPortfolio() {
        return portfolioService.getPortfolio();
    }

    @GetMapping("/projects")
    public List<ProjectItem> getProjects() {
        return portfolioService.getProjects();
    }

    @PostMapping("/contact")
    public ResponseEntity<ContactResponse> submitContact(@Valid @RequestBody ContactRequest request) {
        return ResponseEntity.ok(contactService.submit(request));
    }
}
