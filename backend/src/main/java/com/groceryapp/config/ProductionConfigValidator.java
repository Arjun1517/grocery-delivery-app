package com.groceryapp.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

/**
 * Validates that all required environment variables are set in production.
 * This component runs on startup and fails immediately if critical config is missing.
 */
@Component
@Profile("prod")
public class ProductionConfigValidator implements CommandLineRunner {

    @Override
    public void run(String... args) throws Exception {
        validateProductionConfiguration();
    }

    private void validateProductionConfiguration() {
        StringBuilder errors = new StringBuilder();

        // Check database configuration
        String dbUrl = System.getenv("DB_URL");
        if (dbUrl == null || dbUrl.trim().isEmpty()) {
            errors.append("❌ DB_URL environment variable is not set\n");
        }

        String dbUsername = System.getenv("DB_USERNAME");
        if (dbUsername == null || dbUsername.trim().isEmpty()) {
            errors.append("❌ DB_USERNAME environment variable is not set\n");
        }

        String dbPassword = System.getenv("DB_PASSWORD");
        if (dbPassword == null || dbPassword.trim().isEmpty()) {
            errors.append("❌ DB_PASSWORD environment variable is not set\n");
        }

        // Check JWT configuration
        String jwtSecret = System.getenv("JWT_SECRET");
        if (jwtSecret == null || jwtSecret.trim().isEmpty()) {
            errors.append("❌ JWT_SECRET environment variable is not set\n");
        }

        // Check SPRING_PROFILES_ACTIVE
        String activeProfile = System.getenv("SPRING_PROFILES_ACTIVE");
        if (activeProfile == null || !activeProfile.contains("prod")) {
            errors.append("⚠️ WARNING: SPRING_PROFILES_ACTIVE should be set to 'prod' (current: " + activeProfile + ")\n");
        }

        // If any errors, fail startup
        if (errors.length() > 0) {
            String message = "\n" +
                "╔════════════════════════════════════════════════════════════════╗\n" +
                "║ PRODUCTION CONFIGURATION ERROR - Application Cannot Start      ║\n" +
                "╚════════════════════════════════════════════════════════════════╝\n" +
                "\n" +
                errors.toString() +
                "\nREQUIRED ENVIRONMENT VARIABLES FOR RENDER:\n" +
                "  - DB_URL: PostgreSQL JDBC URL (e.g., jdbc:postgresql://...)\n" +
                "  - DB_USERNAME: PostgreSQL username\n" +
                "  - DB_PASSWORD: PostgreSQL password\n" +
                "  - JWT_SECRET: Long random string for JWT signing\n" +
                "  - SPRING_PROFILES_ACTIVE: Should be 'prod'\n" +
                "\nSee Render dashboard Environment tab.\n";

            throw new IllegalStateException(message);
        }

        System.out.println("✅ Production configuration validated successfully");
        System.out.println("   - DB_URL: " + (dbUrl != null ? "✓ Set" : "✗ Missing"));
        System.out.println("   - DB_USERNAME: " + (dbUsername != null ? "✓ Set" : "✗ Missing"));
        System.out.println("   - DB_PASSWORD: " + (dbPassword != null ? "✓ Set" : "✗ Missing"));
        System.out.println("   - JWT_SECRET: " + (jwtSecret != null ? "✓ Set" : "✗ Missing"));
    }
}
