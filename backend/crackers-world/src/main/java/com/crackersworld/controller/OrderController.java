package com.crackersworld.controller;

import com.crackersworld.dto.*;
import com.crackersworld.security.UserDetailsImpl;
import com.crackersworld.service.impl.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/checkout")
    public ResponseEntity<ApiResponse<PaymentIntentResponse>> checkout(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody CheckoutRequest request) {
        PaymentIntentResponse response = orderService.createOrder(userDetails.getId(), request);
        return ResponseEntity.ok(ApiResponse.success(response, "Order created successfully"));
    }

    @PostMapping("/confirm-payment")
    public ResponseEntity<ApiResponse<OrderResponse>> confirmPayment(
            @RequestParam String paymentIntentId) {
        OrderResponse order = orderService.confirmPayment(paymentIntentId);
        return ResponseEntity.ok(ApiResponse.success(order, "Payment confirmed"));
    }

    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<Page<OrderResponse>>> getMyOrders(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Page<OrderResponse> orders = orderService.getUserOrders(userDetails.getId(),
                PageRequest.of(page, size, Sort.by("createdAt").descending()));
        return ResponseEntity.ok(ApiResponse.success(orders));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrder(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long orderId) {
        return ResponseEntity.ok(ApiResponse.success(
                orderService.getOrderById(userDetails.getId(), orderId)));
    }
}
