package com.groceryapp.controller;

import com.groceryapp.service.AIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * AI Controller — Backend-mediated AI requests.
 * Never exposes the API key to the frontend.
 * All AI calls go through here, grounded in real product data.
 */
@RestController
@RequestMapping("/api/ai")
public class AIController {

    @Autowired
    private AIService aiService;

    /**
     * Natural-language grocery assistant.
     * POST /api/ai/chat
     * Body: { "message": "Suggest groceries for biryani" }
     */
    @PostMapping("/chat")
    public ResponseEntity<?> chat(
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        String message = body.get("message");
        if (message == null || message.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Message is required"));
        }
        String response = aiService.chat(message.trim(), authentication.getName());
        return ResponseEntity.ok(Map.of("reply", response));
    }

    /**
     * Smart shopping list generation.
     * POST /api/ai/shopping-list
     * Body: { "request": "Weekly groceries for 4 people" }
     */
    @PostMapping("/shopping-list")
    public ResponseEntity<?> generateShoppingList(
            @RequestBody Map<String, String> body,
            Authentication authentication) {
        String request = body.get("request");
        if (request == null || request.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Request is required"));
        }
        var result = aiService.generateShoppingList(request.trim());
        return ResponseEntity.ok(result);
    }

    /**
     * Natural-language product search.
     * POST /api/ai/search
     * Body: { "query": "fresh fruits under 200" }
     */
    @PostMapping("/search")
    public ResponseEntity<?> naturalLanguageSearch(
            @RequestBody Map<String, String> body) {
        String query = body.get("query");
        if (query == null || query.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Query is required"));
        }
        var products = aiService.naturalLanguageSearch(query.trim());
        return ResponseEntity.ok(products);
    }

    /**
     * Product recommendations based on cart contents.
     * GET /api/ai/recommendations
     */
    @GetMapping("/recommendations")
    public ResponseEntity<?> getRecommendations(Authentication authentication) {
        var products = aiService.getPersonalizedRecommendations(authentication.getName());
        return ResponseEntity.ok(products);
    }
}
