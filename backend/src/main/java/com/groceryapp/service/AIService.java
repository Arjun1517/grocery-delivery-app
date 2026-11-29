package com.groceryapp.service;

import com.groceryapp.dto.ProductResponse;
import com.groceryapp.model.CartItem;
import com.groceryapp.model.Product;
import com.groceryapp.model.User;
import com.groceryapp.repository.CartItemRepository;
import com.groceryapp.repository.ProductRepository;
import com.groceryapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

/**
 * AIService — Google Gemini integration for GreenCart.
 *
 * All product recommendations are grounded in real database records.
 * The AI never invents prices, availability, or stock levels.
 * API key is read from environment / application.properties and never
 * sent to the frontend.
 */
@Service
public class AIService {

    @Value("${gemini.api.key:}")
    private String geminiApiKey;

    @Value("${gemini.model:gemini-1.5-flash}")
    private String geminiModel;

    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final CartItemRepository cartItemRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    public AIService(ProductRepository productRepository,
                     UserRepository userRepository,
                     CartItemRepository cartItemRepository) {
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.cartItemRepository = cartItemRepository;
    }

    // ─── Public API ────────────────────────────────────────────────────────────

    /**
     * General grocery shopping assistant.
     * Grounds the response in actual catalogue data.
     */
    public String chat(String userMessage, String customerEmail) {
        List<Product> allProducts = productRepository.findAll();
        String catalogue = buildCatalogueSummary(allProducts);

        String systemPrompt = """
                You are GreenCart's friendly grocery shopping assistant.
                You help customers find groceries, suggest meal ingredients, and answer shopping questions.

                Available products in our store (use ONLY these — never invent products):
                %s

                Rules:
                - Only recommend products that actually exist in the catalogue above.
                - Always mention the actual price from the catalogue.
                - If a product is out of stock (stock = 0), say so and suggest alternatives.
                - Be concise, friendly, and practical.
                - Format product suggestions as a simple bullet list.
                - Never make up availability, prices, or nutritional facts.
                """.formatted(catalogue);

        return callGemini(systemPrompt, userMessage);
    }

    /**
     * Generate a smart shopping list grounded in real products.
     * Returns a map with { items: [...ProductResponse], summary: "..." }
     */
    public Map<String, Object> generateShoppingList(String request) {
        List<Product> allProducts = productRepository.findAll();
        String catalogue = buildCatalogueSummary(allProducts);

        String systemPrompt = """
                You are a grocery shopping list generator for GreenCart.
                Given a customer request, return a JSON array of product IDs from the catalogue.

                Available products (id: name: price):
                %s

                Return ONLY a JSON object in this exact format, no markdown, no explanation:
                {"productIds": [1, 5, 12], "note": "Brief helpful note about the list"}

                Rules:
                - Only use product IDs from the list above.
                - Prefer in-stock items (stock > 0).
                - Maximum 10 items per list.
                - If nothing matches, return {"productIds": [], "note": "No matching products found"}
                """.formatted(catalogue);

        String rawResponse = callGemini(systemPrompt, request);

        try {
            // Parse the JSON response
            String cleaned = rawResponse.replaceAll("```json", "").replaceAll("```", "").trim();
            // Simple extraction of productIds array
            List<Long> ids = extractProductIds(cleaned);
            List<Product> selected = productRepository.findAllById(ids);
            List<Map<String, Object>> items = selected.stream()
                    .map(this::productToMap)
                    .collect(Collectors.toList());

            String note = extractNote(cleaned);
            double total = selected.stream()
                    .mapToDouble(p -> {
                        BigDecimal price = (p.getOfferPrice() != null
                                && p.getOfferPrice().compareTo(p.getPrice()) < 0)
                                ? p.getOfferPrice() : p.getPrice();
                        return price.doubleValue();
                    })
                    .sum();

            return Map.of(
                    "items", items,
                    "note", note,
                    "estimatedTotal", String.format("%.2f", total)
            );
        } catch (Exception e) {
            // Fallback: return top 5 popular products
            List<Product> fallback = productRepository.findAll().stream()
                    .filter(p -> p.getStock() > 0)
                    .limit(5)
                    .collect(Collectors.toList());
            return Map.of(
                    "items", fallback.stream().map(this::productToMap).collect(Collectors.toList()),
                    "note", "Here are some popular items to get you started.",
                    "estimatedTotal", "0.00"
            );
        }
    }

    /**
     * Natural-language product search — translates conversational queries
     * into filtered product lists from the actual catalogue.
     */
    public List<Map<String, Object>> naturalLanguageSearch(String query) {
        List<Product> allProducts = productRepository.findAll();
        String catalogue = buildCatalogueSummary(allProducts);

        String systemPrompt = """
                You are a product search engine for GreenCart.
                Given a natural-language search query, return matching product IDs.

                Available products (id: name: price: category):
                %s

                Return ONLY a JSON array of product IDs, no markdown, no explanation:
                [1, 5, 12]

                Match by name, category, description, or implied use case.
                Maximum 12 results. If nothing matches, return [].
                """.formatted(catalogue);

        String rawResponse = callGemini(systemPrompt, query);

        try {
            String cleaned = rawResponse.replaceAll("```json", "").replaceAll("```", "").trim();
            List<Long> ids = extractIds(cleaned);
            return productRepository.findAllById(ids).stream()
                    .map(this::productToMap)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            // Fall back to keyword search
            return productRepository.searchByName(query).stream()
                    .limit(12)
                    .map(this::productToMap)
                    .collect(Collectors.toList());
        }
    }

    /**
     * Personalized recommendations based on cart contents and purchase history.
     */
    public List<Map<String, Object>> getPersonalizedRecommendations(String customerEmail) {
        // Get current cart contents
        Optional<User> userOpt = userRepository.findByEmail(customerEmail);
        List<String> cartProductNames = new ArrayList<>();
        if (userOpt.isPresent()) {
            cartProductNames = cartItemRepository.findByUser(userOpt.get())
                    .stream()
                    .map(item -> item.getProduct().getName())
                    .collect(Collectors.toList());
        }

        List<Product> allProducts = productRepository.findAll();
        String catalogue = buildCatalogueSummary(allProducts);

        String context = cartProductNames.isEmpty()
                ? "The customer has an empty cart."
                : "Customer's cart currently has: " + String.join(", ", cartProductNames);

        String systemPrompt = """
                You are a product recommendation engine for GreenCart grocery store.
                %s

                Available products:
                %s

                Suggest 4–6 complementary or popular products the customer would likely want.
                Return ONLY a JSON array of product IDs, no markdown:
                [1, 5, 12]
                """.formatted(context, catalogue);

        String rawResponse = callGemini(systemPrompt, "Give me recommendations");

        try {
            String cleaned = rawResponse.replaceAll("```json", "").replaceAll("```", "").trim();
            List<Long> ids = extractIds(cleaned);
            List<Product> recs = productRepository.findAllById(ids);
            // Filter out products already in cart
            Set<String> cartNames = new HashSet<>(cartProductNames);
            return recs.stream()
                    .filter(p -> !cartNames.contains(p.getName()) && p.getStock() > 0)
                    .map(this::productToMap)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            // Return popular in-stock items as fallback
            return allProducts.stream()
                    .filter(p -> p.getStock() > 0)
                    .limit(6)
                    .map(this::productToMap)
                    .collect(Collectors.toList());
        }
    }

    // ─── Gemini API Call ───────────────────────────────────────────────────────

    private String callGemini(String systemPrompt, String userMessage) {
        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            return "AI features are currently unavailable. Please configure GEMINI_API_KEY in the server environment.";
        }

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + geminiModel + ":generateContent?key=" + geminiApiKey;

        // Build request body
        Map<String, Object> part = Map.of("text", systemPrompt + "\n\nUser: " + userMessage);
        Map<String, Object> content = Map.of("parts", List.of(part));
        Map<String, Object> body = Map.of("contents", List.of(content));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                // Extract text from Gemini response structure
                List candidates = (List) response.getBody().get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map candidate = (Map) candidates.get(0);
                    Map contentMap = (Map) candidate.get("content");
                    List parts = (List) contentMap.get("parts");
                    if (parts != null && !parts.isEmpty()) {
                        return (String) ((Map) parts.get(0)).get("text");
                    }
                }
            }
            return "I couldn't process that request right now. Please try again.";
        } catch (Exception e) {
            return "AI service temporarily unavailable: " + e.getMessage();
        }
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private String buildCatalogueSummary(List<Product> products) {
        return products.stream()
                .map(p -> {
                    BigDecimal price = (p.getOfferPrice() != null
                            && p.getOfferPrice().compareTo(p.getPrice()) < 0)
                            ? p.getOfferPrice() : p.getPrice();
                    return String.format("ID:%d | %s | ₹%.2f | %s | stock:%d",
                            p.getId(), p.getName(), price.doubleValue(),
                            p.getCategory() != null ? p.getCategory().getName() : "Uncategorized",
                            p.getStock());
                })
                .collect(Collectors.joining("\n"));
    }

    private Map<String, Object> productToMap(Product p) {
        BigDecimal price = (p.getOfferPrice() != null
                && p.getOfferPrice().compareTo(p.getPrice()) < 0)
                ? p.getOfferPrice() : p.getPrice();
        List<String> imgs = p.getImageList();
        return Map.of(
                "id", p.getId(),
                "name", p.getName(),
                "price", price,
                "mrp", p.getPrice(),
                "offerPrice", p.getOfferPrice() != null ? p.getOfferPrice() : p.getPrice(),
                "stock", p.getStock(),
                "imageUrl", imgs.isEmpty() ? (p.getImageUrl() != null ? p.getImageUrl() : "") : imgs.get(0),
                "categoryName", p.getCategory() != null ? p.getCategory().getName() : "",
                "description", p.getDescription() != null ? p.getDescription() : ""
        );
    }

    @SuppressWarnings("unchecked")
    private List<Long> extractProductIds(String json) {
        // Extract from {"productIds": [...]}
        int start = json.indexOf('[');
        int end = json.lastIndexOf(']');
        if (start < 0 || end < 0) return List.of();
        return extractIds(json.substring(start, end + 1));
    }

    private List<Long> extractIds(String json) {
        // Parse [1, 2, 3] style array
        json = json.trim().replaceAll("[\\[\\]\\s]", "");
        if (json.isEmpty()) return List.of();
        String[] parts = json.split(",");
        List<Long> ids = new ArrayList<>();
        for (String part : parts) {
            try { ids.add(Long.parseLong(part.trim())); } catch (NumberFormatException ignored) {}
        }
        return ids;
    }

    private String extractNote(String json) {
        int noteIdx = json.indexOf("\"note\"");
        if (noteIdx < 0) return "";
        int colonIdx = json.indexOf(":", noteIdx);
        int quoteStart = json.indexOf("\"", colonIdx + 1);
        int quoteEnd = json.indexOf("\"", quoteStart + 1);
        if (quoteStart < 0 || quoteEnd < 0) return "";
        return json.substring(quoteStart + 1, quoteEnd);
    }
}
