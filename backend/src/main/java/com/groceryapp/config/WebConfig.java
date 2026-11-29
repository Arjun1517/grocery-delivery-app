package com.groceryapp.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.groceryapp.service.FileStorageService;

import java.nio.file.Paths;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Autowired
    private FileStorageService fileStorageService;

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Serve uploaded files
        String uploadPath = fileStorageService.getUploadDir();
        String absolutePath = Paths.get(uploadPath).toAbsolutePath().toString();
        
        registry
                .addResourceHandler("/uploads/**")
                .addResourceLocations("file:" + absolutePath + "/")
                .setCachePeriod(3600);
        
        // Serve product images from project root
        String projectImagesPath = Paths.get("/Users/macbook/Desktop/grocery delivery app").toAbsolutePath().toString();
        registry
                .addResourceHandler("/images/**")
                .addResourceLocations("file:/Users/macbook/Desktop/grocery%20delivery%20app/backend/images/")
                .setCachePeriod(3600);
        
        // Serve React frontend static assets (CSS, JS, images, fonts from /assets folder)
        // These are compiled from frontend/dist during Docker build and placed in src/main/resources/static/assets/
        registry
                .addResourceHandler("/assets/**")
                .addResourceLocations("classpath:/static/assets/")
                .setCachePeriod(3600);
        
        // Serve individual static files (favicon, etc.) from root of static folder
        registry
                .addResourceHandler("/*.js", "/*.css", "/*.svg", "/*.png", "/*.jpg", "/*.jpeg", "/*.gif", "/*.ico")
                .addResourceLocations("classpath:/static/")
                .setCachePeriod(3600);
        
        // Serve fonts
        registry
                .addResourceHandler("/**/*.woff", "/**/*.woff2", "/**/*.ttf", "/**/*.eot")
                .addResourceLocations("classpath:/static/")
                .setCachePeriod(3600);
        
        // Note: index.html is served by SpaController for all unmapped routes
        // This prevents /** from catching /api/** requests
    }
}

