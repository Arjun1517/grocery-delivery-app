package com.groceryapp.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseBody;

/**
 * Controller for single-page application (SPA) routing.
 * 
 * Serves index.html for all non-API, non-static routes.
 * This allows React Router to handle client-side routing.
 * 
 * Order of matching:
 * 1. Spring Security filters (allow /api/*, /static/*, etc.)
 * 2. REST controllers (/api/**)
 * 3. Static resource handlers (/assets/**, /*.css, etc.)
 * 4. This controller serves index.html for everything else
 */
@Controller
public class SpaController {

    @Autowired
    private ResourceLoader resourceLoader;

    /**
     * Handle root path and all SPA routes
     * Returns the actual index.html resource to avoid forwarding loops
     */
    @GetMapping(value = {"/", "/{path:[^\\.]*}", "/{path:[^\\.]*}/{subpath:[^\\.]*}"}, produces = MediaType.TEXT_HTML_VALUE)
    @ResponseBody
    public Resource root() {
        return resourceLoader.getResource("classpath:/static/index.html");
    }
}
