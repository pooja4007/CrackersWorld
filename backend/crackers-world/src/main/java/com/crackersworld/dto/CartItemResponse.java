package com.crackersworld.dto;

import com.crackersworld.enums.QuantityType;
import lombok.Data;
import java.math.BigDecimal;

@Data
public class CartItemResponse {
    private Long id;
    private Long productId;
    private String productName;
    private String productImage;
    private Integer quantity;
    private QuantityType quantityType;
    private BigDecimal unitPrice;
    private BigDecimal subtotal;
}
