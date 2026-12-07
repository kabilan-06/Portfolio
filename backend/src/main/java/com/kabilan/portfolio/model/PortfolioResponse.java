package com.kabilan.portfolio.model;

import java.util.List;

public record PortfolioResponse(
        ProfileInfo profile,
        List<SkillCategory> skills,
        List<ProjectItem> projects,
        List<ExperienceItem> experience,
        List<EducationItem> education
) {
    public record ProfileInfo(
            String name,
            String role,
            String tagline,
            String summary,
            String email,
            String phone,
            String location,
            String githubUrl,
            String linkedinUrl,
            String leetcodeUrl,
            String avatarUrl,
            String leetcodeSolved,
            String graduationYear
    ) {}

    public record SkillCategory(
            String category,
            List<String> items
    ) {}

    public record ProjectItem(
            String id,
            String title,
            String repoName,
            String description,
            List<String> highlights,
            List<String> techStack,
            String primaryLanguage,
            String category,
            String githubUrl,
            String liveUrl,
            int stars,
            boolean featured,
            boolean fork
    ) {}

    public record ExperienceItem(
            String title,
            String organization,
            String period,
            List<String> techStack,
            List<String> highlights
    ) {}

    public record EducationItem(
            String institution,
            String degree,
            String period,
            String grade
    ) {}
}
