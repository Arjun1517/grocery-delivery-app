package com.groceryapp.model;

import jakarta.persistence.*;
import org.hibernate.annotations.DynamicUpdate;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@DynamicUpdate  // Force fresh reads from database
public class Product {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @ManyToOne
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;

    /** Discounted price shown to customers. Null means no discount. */
    @Column(precision = 10, scale = 2)
    private BigDecimal offerPrice;
    
    @Column(nullable = false)
    private Integer stock;

    /** Legacy single image URL — kept for backwards compatibility */
    private String imageUrl;

    /** Up to 4 product images stored as comma-separated URLs */
    @Column(length = 2000)
    private String images;
    
    @Column(length = 1000)
    private String description;

    // Constructors
    public Product() {
    }

    public Product(Long id, String name, Category category, BigDecimal price, Integer stock, String imageUrl, String description) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.price = price;
        this.stock = stock;
        this.imageUrl = imageUrl;
        this.description = description;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getOfferPrice() {
        return offerPrice;
    }

    public void setOfferPrice(BigDecimal offerPrice) {
        this.offerPrice = offerPrice;
    }

    public String getImages() {
        return images;
    }

    public void setImages(String images) {
        this.images = images;
    }

    /** Returns list of image URLs. Falls back to imageUrl if images field is empty. */
    @jakarta.persistence.Transient
    public List<String> getImageList() {
        if (images != null && !images.isBlank()) {
            return java.util.Arrays.stream(images.split(","))
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .collect(java.util.stream.Collectors.toList());
        }
        if (imageUrl != null && !imageUrl.isBlank()) {
            return List.of(imageUrl);
        }
        return new ArrayList<>();
    }
}
