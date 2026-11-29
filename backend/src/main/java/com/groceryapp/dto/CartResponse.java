package com.groceryapp.dto;

import java.math.BigDecimal;
import java.util.List;

public class CartResponse {
    private List<CartItemResponse> items;
    private BigDecimal subtotal;
    private Integer totalItems;


    public List<CartItemResponse> getItems() {
        return items;
    }

    public void setItems(List<CartItemResponse> items) {
        this.items = items;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }

    public Integer getTotalItems() {
        return totalItems;
    }

    public void setTotalItems(Integer totalItems) {
        this.totalItems = totalItems;
    }

    // Constructors
    public CartResponse() {
    }

    public CartResponse(List<CartItemResponse> items, BigDecimal subtotal, Integer totalItems) {
        this.items = items;
        this.subtotal = subtotal;
        this.totalItems = totalItems;
    }

}
