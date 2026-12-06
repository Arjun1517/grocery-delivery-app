package com.groceryapp.service;

import com.groceryapp.dto.AddToCartRequest;
import com.groceryapp.dto.CartItemResponse;
import com.groceryapp.dto.CartResponse;
import com.groceryapp.model.CartItem;
import com.groceryapp.model.Product;
import com.groceryapp.model.User;
import com.groceryapp.repository.CartItemRepository;
import com.groceryapp.repository.ProductRepository;
import com.groceryapp.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CartService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartItemRepository cartItemRepository, ProductRepository productRepository, UserRepository userRepository) {
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    public CartResponse getCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        List<CartItem> cartItems = cartItemRepository.findByUser(user);

        List<CartItemResponse> responses = cartItems.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());

        BigDecimal subtotal = responses.stream()
                .map(CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new CartResponse(
                responses,
                subtotal,
                cartItems.stream().mapToInt(CartItem::getQuantity).sum()
        );
    }

    @Transactional
    public CartResponse addToCart(String email, AddToCartRequest request) {
        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity must be at least 1");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found with id: " + request.getProductId()));

        if (product.getStock() == null || product.getStock() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Product is out of stock");
        }

        // Check if item already exists
        CartItem existingItem = cartItemRepository.findByUserAndProductId(user, request.getProductId()).orElse(null);

        if (existingItem != null) {
            // Update quantity
            int newQuantity = existingItem.getQuantity() + request.getQuantity();
            if (newQuantity > product.getStock()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot add more than available stock: " + product.getStock());
            }
            existingItem.setQuantity(newQuantity);
            cartItemRepository.save(existingItem);
        } else {
            if (request.getQuantity() > product.getStock()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot add more than available stock: " + product.getStock());
            }
            // Create new cart item
            CartItem newItem = new CartItem();
            newItem.setUser(user);
            newItem.setProduct(product);
            newItem.setQuantity(request.getQuantity());
            cartItemRepository.save(newItem);
        }

        return getCart(email);
    }

    @Transactional
    public CartResponse updateQuantity(String email, Long cartItemId, Integer quantity) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cart item not found"));

        // Verify this cart item belongs to the user
        if (!cartItem.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only update your own cart items");
        }

        if (quantity == null || quantity <= 0) {
            // Remove item if quantity is 0 or less
            cartItemRepository.delete(cartItem);
        } else {
            // Update quantity
            Product product = cartItem.getProduct();
            if (quantity > product.getStock()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cannot update to more than available stock: " + product.getStock());
            }
            cartItem.setQuantity(quantity);
            cartItemRepository.save(cartItem);
        }

        return getCart(email);
    }

    @Transactional
    public CartResponse removeFromCart(String email, Long cartItemId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Cart item not found"));

        // Verify this cart item belongs to the user
        if (!cartItem.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only remove your own cart items");
        }

        cartItemRepository.delete(cartItem);

        return getCart(email);
    }

    @Transactional
    public void clearCart(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        cartItemRepository.deleteByUser(user);
    }

    private CartItemResponse convertToResponse(CartItem item) {
        Product product = item.getProduct();
        // Use offer price if set and lower than MRP
        java.math.BigDecimal unitPrice = (product.getOfferPrice() != null
                && product.getOfferPrice().compareTo(product.getPrice()) < 0)
                ? product.getOfferPrice()
                : product.getPrice();
        java.math.BigDecimal subtotal = unitPrice.multiply(java.math.BigDecimal.valueOf(item.getQuantity()));

        // Resolve primary image
        java.util.List<String> imgs = product.getImageList();
        String imgUrl = imgs.isEmpty() ? (product.getImageUrl() != null ? product.getImageUrl() : "") : imgs.get(0);

        return new CartItemResponse(
                item.getId(),
                product.getId(),
                product.getName(),
                product.getCategory().getName(),
                unitPrice,
                item.getQuantity(),
                subtotal,
                imgUrl
        );
    }
}
