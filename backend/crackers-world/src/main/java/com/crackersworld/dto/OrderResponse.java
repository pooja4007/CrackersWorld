package com.crackersworld.dto;

import com.crackersworld.enums.OrderStatus;
import com.crackersworld.enums.PaymentStatus;
import com.crackersworld.enums.QuantityType;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class OrderResponse {
    private Long id;
    private String orderNumber;
    private List<OrderItemResponse> items;
    private String shippingFullName;
    private String shippingPhone;
    private String shippingAddressLine1;
    private String shippingAddressLine2;
    private String shippingCity;
    private String shippingState;
    private String shippingPincode;
    private String shippingCountry;
    private BigDecimal subtotal;
    private BigDecimal shippingCharge;
    private BigDecimal discount;
    private BigDecimal tax;
    private BigDecimal totalAmount;
    private OrderStatus orderStatus;
    private PaymentStatus paymentStatus;
    private String paymentMethod;
    private LocalDateTime paymentDate;
    private String trackingNumber;
    private String shippingCarrier;
    private LocalDateTime shippedAt;
    private LocalDateTime deliveredAt;
    private LocalDateTime estimatedDelivery;
    private String notes;
    private LocalDateTime createdAt;

    @Data
    public static class OrderItemResponse {
        private Long id;
        private Long productId;
        private String productName;
        private String productImage;
        private Integer quantity;
        private QuantityType quantityType;
        private BigDecimal unitPrice;
        private BigDecimal subtotal;
    }
}
