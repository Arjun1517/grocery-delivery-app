package com.groceryapp.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;

/**
 * Controller for single-page application (SPA) routing.
 * 
 * Redirects all non-API, non-static routes to index.html so React Router can handle them.
 * This is necessary for client-side routing in React apps.
 * 
 * Order of matching:
 * 1. Spring Security filters (allow /api/*, /static/*, etc.)
 * 2. REST controllers (/api/**)
 * 3. Static resource handlers (/assets/**, /*.css, etc.)
 * 4. This controller catches everything else and returns index.html
 */
@Controller
public class SpaController {

    /**
     * Forward all unmapped requests to index.html
     * This allows React Router to handle client-side routing
     */
    @RequestMapping(value = {"/", "/**"})
    public String forward() {
        // Return "forward:/index.html" to serve index.html without changing the URL
        // This lets React Router handle the actual routing on the client side
        return "forward:/index.html";
    }
}
