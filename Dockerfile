# Multi-stage build for Spring Boot application with React frontend  
# Cache-bust: Force rebuild - BUILD_TIMESTAMP=2026-11-30T02:50:00Z
# This ensures Docker layers are not reused from cache

# Stage 1: Build React Frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci --prefer-offline --no-audit
COPY frontend .
# Build for production - this makes Vite use .env.production
RUN NODE_ENV=production npm run build -- --mode production
# Result: /app/frontend/dist contains built static assets

# Stage 2: Build Backend (Java/Spring Boot)
FROM maven:3.9.4-eclipse-temurin-17 AS backend-builder
WORKDIR /app

# Copy pom.xml and download dependencies
COPY backend/pom.xml .
RUN mvn dependency:go-offline -B

# Copy source code
COPY backend/src ./src

# Copy frontend build to backend resources BEFORE building JAR
# This ensures static files are INSIDE the JAR
COPY --from=frontend-builder /app/frontend/dist ./src/main/resources/static/

# Build the application - JAR now includes static files
RUN mvn clean package -DskipTests

# Stage 3: Runtime
FROM eclipse-temurin:17-jre-alpine

WORKDIR /app

# Copy the built Java JAR from backend builder stage
# The JAR already contains the frontend static files
COPY --from=backend-builder /app/target/*.jar app.jar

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
