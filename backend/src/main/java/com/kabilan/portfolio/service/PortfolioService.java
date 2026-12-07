package com.kabilan.portfolio.service;

import com.kabilan.portfolio.model.PortfolioResponse;
import com.kabilan.portfolio.model.PortfolioResponse.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.*;

@Service
public class PortfolioService {

    private static final Set<String> EXCLUDED_REPOS = Set.of(
            "quiz-management-application",
            "echomuse",
            "fitness-tracker-app"
    );

    private final String githubUsername;
    private final RestClient restClient;

    public PortfolioService(@Value("${app.github.username:kabilan-06}") String githubUsername) {
        this.githubUsername = githubUsername;
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(3));
        requestFactory.setReadTimeout(Duration.ofSeconds(3));
        this.restClient = RestClient.builder()
                .baseUrl("https://api.github.com")
                .defaultHeader("User-Agent", "Kabilan-Portfolio-SpringBoot")
                .requestFactory(requestFactory)
                .build();
    }

    public PortfolioResponse getPortfolio() {
        return new PortfolioResponse(
                buildProfile(),
                buildSkills(),
                getProjects(),
                buildExperience(),
                buildEducation()
        );
    }

    public List<ProjectItem> getProjects() {
        List<ProjectItem> curated = buildCuratedProjects();
        Map<String, Map<String, Object>> liveRepos = fetchLiveGithubRepos();
        if (liveRepos.isEmpty()) {
            return curated;
        }

        List<ProjectItem> merged = new ArrayList<>();
        Set<String> seen = new HashSet<>();

        for (ProjectItem item : curated) {
            seen.add(item.repoName().toLowerCase(Locale.ROOT));
            Map<String, Object> gh = liveRepos.get(item.repoName().toLowerCase(Locale.ROOT));
            if (gh != null) {
                int stars = gh.get("stargazers_count") instanceof Number n ? n.intValue() : item.stars();
                String liveUrl = nonBlank((String) gh.get("homepage"), item.liveUrl());
                String lang = nonBlank((String) gh.get("language"), item.primaryLanguage());
                merged.add(new ProjectItem(
                        item.id(), item.title(), item.repoName(), item.description(),
                        item.highlights(), item.techStack(), lang, item.category(),
                        item.githubUrl(), liveUrl, stars, item.featured(), item.fork()
                ));
            } else {
                merged.add(item);
            }
        }

        // Append any newly created public non-fork repos not in curated or excluded list
        for (Map.Entry<String, Map<String, Object>> entry : liveRepos.entrySet()) {
            if (seen.contains(entry.getKey()) || EXCLUDED_REPOS.contains(entry.getKey())) continue;
            Map<String, Object> gh = entry.getValue();
            boolean isFork = Boolean.TRUE.equals(gh.get("fork"));
            if (isFork) continue;

            String name = String.valueOf(gh.get("name"));
            String desc = nonBlank((String) gh.get("description"), "Public GitHub repository by Kabilan S.");
            String lang = nonBlank((String) gh.get("language"), "Code");
            String url = String.valueOf(gh.get("html_url"));
            String homepage = (String) gh.get("homepage");
            int stars = gh.get("stargazers_count") instanceof Number n ? n.intValue() : 0;

            merged.add(new ProjectItem(
                    name.toLowerCase(Locale.ROOT),
                    formatRepoTitle(name),
                    name,
                    desc,
                    List.of(),
                    List.of(lang),
                    lang,
                    "GitHub",
                    url,
                    homepage,
                    stars,
                    false,
                    false
            ));
        }

        return merged;
    }

    private Map<String, Map<String, Object>> fetchLiveGithubRepos() {
        try {
            List<Map<String, Object>> repos = restClient.get()
                    .uri("/users/{username}/repos?per_page=100&sort=updated", githubUsername)
                    .retrieve()
                    .body(new ParameterizedTypeReference<>() {});
            if (repos == null) return Map.of();

            Map<String, Map<String, Object>> map = new LinkedHashMap<>();
            for (Map<String, Object> repo : repos) {
                Object nameObj = repo.get("name");
                if (nameObj != null) {
                    map.put(nameObj.toString().toLowerCase(Locale.ROOT), repo);
                }
            }
            return map;
        } catch (Exception ignored) {
            // Graceful fallback when offline or rate-limited
            return Map.of();
        }
    }

    private ProfileInfo buildProfile() {
        return new ProfileInfo(
                "Kabilan S",
                "Java & React Full-Stack Developer",
                "Building scalable full-stack & AI-integrated web applications with Spring Boot, React.js, FastAPI, and PostgreSQL.",
                "Computer Science and Design undergraduate (graduating 2027) with hands-on experience in Java-first full-stack development using Spring Boot, React.js, FastAPI and PostgreSQL. Built full-stack and AI-integrated applications featuring authentication, role-based access control and ML-driven automation through academic projects and hackathons. Solved 200+ problems on LeetCode. Seeking a full-stack developer internship or entry-level role to apply technical skills and grow within a collaborative team.",
                "kabilan4549@gmail.com",
                "+91 9363340253",
                "Coimbatore, India",
                "https://github.com/kabilan-06",
                "https://www.linkedin.com/in/kabilan-jul06/",
                "https://leetcode.com/u/kabilan4549/",
                "https://avatars.githubusercontent.com/u/174109917?v=4",
                "200+",
                "2027"
        );
    }

    private List<SkillCategory> buildSkills() {
        return List.of(
                new SkillCategory("Programming Languages", List.of("Java", "Python", "JavaScript", "C++")),
                new SkillCategory("Frontend Development", List.of("React.js", "Tailwind CSS", "CSS", "HTML")),
                new SkillCategory("Backend & APIs", List.of("Spring Boot", "FastAPI", "REST APIs", "RBAC & Auth")),
                new SkillCategory("Databases & Cloud", List.of("PostgreSQL", "MySQL", "Supabase")),
                new SkillCategory("AI / ML & Tools", List.of("Hugging Face", "mBERT", "Sentence-Transformers", "Git", "VS Code"))
        );
    }

    private List<ProjectItem> buildCuratedProjects() {
        return List.of(
                new ProjectItem(
                        "quiz-management-platform",
                        "Quiz Management Platform",
                        "Quiz-Management-Platform",
                        "Full-stack quiz platform enabling admins to create and manage quizzes and questions, with users attempting quizzes and viewing results in real time.",
                        List.of(
                                "Built a full-stack quiz platform enabling admins to create and manage quizzes and questions, with users attempting quizzes and viewing results in real time",
                                "Implemented secure authentication with role-based access control to separate admin and user workflows",
                                "Designed the PostgreSQL data model for efficient, reliable storage and retrieval of quizzes, questions, and results"
                        ),
                        List.of("React.js", "Spring Boot", "PostgreSQL", "RBAC"),
                        "JavaScript",
                        "Full-Stack",
                        "https://github.com/kabilan-06/Quiz-Management-Platform",
                        "https://quiz-management-platform.vercel.app",
                        1,
                        true,
                        false
                ),
                new ProjectItem(
                        "railway-grievance-redressal",
                        "AI-Enhanced Grievance Redressal System for Railways",
                        "AI-Enhanced-Automated-Grievance-Redressal-System-for-Railways",
                        "AI-powered grievance management system automating complaint registration, classification, priority detection, routing, and tracking for the railway sector.",
                        List.of(
                                "Built an AI-powered grievance management system automating complaint classification and priority detection for the railway sector",
                                "Integrated mBERT (Multilingual BERT) to analyze complaints across multiple languages and improve text understanding",
                                "Implemented role-based access control and real-time status tracking for users and railway officials"
                        ),
                        List.of("React.js", "Spring Boot", "FastAPI", "PostgreSQL", "mBERT"),
                        "JavaScript",
                        "Full-Stack & AI",
                        "https://github.com/kabilan-06/AI-Enhanced-Automated-Grievance-Redressal-System-for-Railways",
                        "https://railway-grievance-frontend-production.up.railway.app",
                        0,
                        true,
                        false
                ),
                new ProjectItem(
                        "career-guidance-system",
                        "AI-Enhanced Career Guidance System",
                        "Career-Guidance-System-and-Personalized-pathways",
                        "Full-stack career guidance platform that helps students and job seekers discover career paths aligned with their skills and interests and generates personalized learning roadmaps.",
                        List.of(
                                "Built a full-stack career guidance platform that helps students and job seekers discover career paths aligned with their skills and interests and generates personalized learning roadmaps",
                                "Integrated a Python AI service using Hugging Face Sentence-Transformers (all-MiniLM-L6-v2) for semantic job and course matching",
                                "Connected a React.js frontend to a Spring Boot backend with a Supabase-hosted PostgreSQL database for reliable data storage"
                        ),
                        List.of("React.js", "Spring Boot", "Python", "PostgreSQL (Supabase)", "Hugging Face"),
                        "JavaScript",
                        "Full-Stack & AI",
                        "https://github.com/kabilan-06/Career-Guidance-System-and-Personalized-pathways",
                        "https://frontend-kabil4.vercel.app",
                        1,
                        true,
                        false
                ),
                new ProjectItem(
                        "codepilot-ai",
                        "CodePilot AI",
                        "CodePilot-AI",
                        "AI-powered code review platform with authentication, intelligent code analysis, bug detection, security checks, optimization suggestions, and Vercel/Render deployment support.",
                        List.of(
                                "Automated code quality analysis with bug detection and security vulnerability checks",
                                "Actionable optimization suggestions powered by AI with user authentication"
                        ),
                        List.of("TypeScript", "React.js", "AI Analysis", "Vercel"),
                        "TypeScript",
                        "Full-Stack & AI",
                        "https://github.com/kabilan-06/CodePilot-AI",
                        "https://code-pilot-ai-umber.vercel.app",
                        1,
                        false,
                        false
                ),
                new ProjectItem(
                        "telemedicine-application",
                        "Multilingual Telemedicine Application",
                        "TeleMedicine_Application",
                        "MultiLingual Telemedicine Application enabling patients and doctors to connect across languages using real-time translation and AI-driven support.",
                        List.of("Real-time multilingual translation and AI-assisted remote healthcare consultations"),
                        List.of("Python", "AI Translation", "Healthcare"),
                        "Python",
                        "Full-Stack & AI",
                        "https://github.com/kabilan-06/TeleMedicine_Application",
                        null,
                        0,
                        false,
                        true
                ),
                new ProjectItem(
                        "advanced-ml-cross-validation",
                        "Advanced ML Cross Validation",
                        "AdvancedML_Project_Cross_Validation",
                        "Machine learning experimentation notebook exploring cross-validation strategies and model evaluation.",
                        List.of("Evaluated ML models using structured cross-validation pipelines"),
                        List.of("Python", "Jupyter Notebook", "Machine Learning"),
                        "Jupyter Notebook",
                        "AI / ML",
                        "https://github.com/kabilan-06/AdvancedML_Project_Cross_Validation",
                        null,
                        0,
                        false,
                        false
                ),
                new ProjectItem(
                        "oasis-intern",
                        "Oasis Web Development Internship",
                        "Oasis-Intern",
                        "Collection of responsive web development and UI design tasks completed during the Oasis Infobyte internship.",
                        List.of("Built responsive web interfaces using HTML, CSS, and JavaScript"),
                        List.of("HTML", "CSS", "JavaScript"),
                        "HTML",
                        "Frontend",
                        "https://github.com/kabilan-06/Oasis-Intern",
                        null,
                        0,
                        false,
                        false
                )
        );
    }

    private List<ExperienceItem> buildExperience() {
        return List.of(
                new ExperienceItem(
                        "Frontend Developer",
                        "Uzhavu Hackathon",
                        "January 2025",
                        List.of("React.js", "FastAPI", "Machine Learning"),
                        List.of(
                                "Designed and developed a responsive React.js frontend for an AI-powered livestock disease prediction system, enabling farmers to input symptoms and receive real-time predictions",
                                "Collaborated with the backend team to integrate FastAPI endpoints and ML models, delivering accurate, symptom-based diagnosis and an intuitive user experience"
                        )
                )
        );
    }

    private List<EducationItem> buildEducation() {
        return List.of(
                new EducationItem(
                        "Sri Krishna College of Engineering and Technology",
                        "Bachelor of Engineering in Computer Science and Design",
                        "Sept 2023 – May 2027",
                        "CGPA: 7.8/10"
                ),
                new EducationItem(
                        "K V Sala Higher Secondary School",
                        "Higher Secondary Certificate (HSC)",
                        "April 2023",
                        "Grade: 87.1%"
                )
        );
    }

    private static String nonBlank(String value, String fallback) {
        return (value != null && !value.isBlank()) ? value : fallback;
    }

    private static String formatRepoTitle(String name) {
        return name.replace('-', ' ').replace('_', ' ');
    }
}
