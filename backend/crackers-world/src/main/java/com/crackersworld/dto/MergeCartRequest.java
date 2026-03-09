package com.crackersworld.dto;

import com.crackersworld.enums.QuantityType;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class MergeCartRequest {
    private List<GuestCartItem> items;

    @Data
    public static class GuestCartItem {
        private Long productId;
        private Integer quantity;
        private QuantityType quantityType;
        private BigDecimal unitPrice;
    }
}
