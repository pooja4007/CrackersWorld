package com.crackersworld.dto;

import com.crackersworld.enums.OrderStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class UpdateOrderStatusRequest {
    @NotNull
    private OrderStatus orderStatus;
    private String trackingNumber;
    private String shippingCarrier;
    private String notes;
}
