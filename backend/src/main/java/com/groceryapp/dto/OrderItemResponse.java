package com.groceryapp.dto;

import java.math.BigDecimal;

public class OrderItemResponse {
    private Long id;
    private String productName;
    private Integer quantity;
    private BigDecimal priceAtOrder;


    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public BigDecimal getPriceAtOrder() {
        return priceAtOrder;
    }

    public void setPriceAtOrder(BigDecimal priceAtOrder) {
        this.priceAtOrder = priceAtOrder;
    }

    // Constructors
    public OrderItemResponse() {
    }

    public OrderItemResponse(Long id, String productName, Integer quantity, BigDecimal priceAtOrder) {
        this.id = id;
        this.productName = productName;
        this.quantity = quantity;
        this.priceAtOrder = priceAtOrder;
    }

}
