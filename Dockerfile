# Multi-stage build for Spring Boot application
# Stage 1: Build
FROM maven:3.9.4-eclipse-temurin-17 AS builder
WORKDIR /app

# Copy pom.xml and download dependencies
COPY backend/pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code
COPY backend/src ./src

# Build the application
RUN mvn clean package -DskipTests

# Stage 2: Runtime
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copy the built JAR from builder stage
COPY --from=builder /app/target/*.jar app.jar

# Create a non-root user for security
RUN addgroup -g 1001 appuser && adduser -u 1001 -G appuser -s /sbin/nologin -D appuser
USER appuser

# Expose port (can be overridden by PORT env var in Render)
EXPOSE 8080

# Health check (commented out - can interfere with startup on slow connections)
# HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
#     CMD curl --fail http://localhost:8080/api/health || exit 1

# Set production profile and environment variables
ENV SPRING_PROFILES_ACTIVE=prod
ENV SPRING_APPLICATION_JSON='{"spring":{"datasource":{"url":"${DB_URL}","username":"${DB_USERNAME}","password":"${DB_PASSWORD}"}}}'

# Run the application with debug logging
ENTRYPOINT ["java", "-Xms64m", "-Xmx256m", "-XX:+UseG1GC", "-jar", "app.jar"]
