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
        
        // Serve React frontend static files (CSS, JS, images, fonts, etc.)
        // These are compiled from frontend/dist during Docker build and placed in src/main/resources/static/
        registry
                .addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .setCachePeriod(3600);
    }
}

