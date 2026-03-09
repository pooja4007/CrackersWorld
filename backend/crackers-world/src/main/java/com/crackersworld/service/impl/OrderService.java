package com.crackersworld.service.impl;

import com.crackersworld.dto.*;
import com.crackersworld.entity.*;
import com.crackersworld.enums.OrderStatus;
import com.crackersworld.enums.PaymentStatus;
import com.crackersworld.exception.BadRequestException;
import com.crackersworld.exception.ResourceNotFoundException;
import com.crackersworld.repository.*;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.param.PaymentIntentCreateParams;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final AddressRepository addressRepository;
    private final CartItemRepository cartItemRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final CartService cartService;

    @Value("${stripe.currency}")
    private String currency;

    private final AtomicLong orderCounter = new AtomicLong(1);

    // ---------------------------------------------------------------
    // Create Order + Stripe Payment Intent
    // ---------------------------------------------------------------
    @Transactional
    public PaymentIntentResponse createOrder(Long userId, CheckoutRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Address address = addressRepository.findById(request.getAddressId())
                .orElseThrow(() -> new ResourceNotFoundException("Address not found"));

        if (!address.getUser().getId().equals(userId)) {
            throw new BadRequestException("Address does not belong to this user");
        }

        // Get user's cart
        Cart cart = cartRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Cart is empty"));

        List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());
        if (cartItems.isEmpty()) {
            throw new BadRequestException("Cart is empty. Please add items before checkout.");
        }

        // Build Order
        Order order = new Order();
        order.setOrderNumber(generateOrderNumber());
        order.setUser(user);
        order.setPaymentMethod(request.getPaymentMethod());
        order.setNotes(request.getNotes());

        // Copy address snapshot
        copyAddressToOrder(order, address);

        // Build order items and calculate totals
        List<OrderItem> orderItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (CartItem cartItem : cartItems) {
            Product product = cartItem.getProduct();
            validateProductStock(product, cartItem);

            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productName(product.getProductName())
                    .productImage(product.getImageUrl())
                    .quantity(cartItem.getQuantity())
                    .quantityType(cartItem.getQuantityType())
                    .unitPrice(cartItem.getUnitPrice())
                    .subtotal(cartItem.getSubtotal())
                    .build();

            orderItems.add(orderItem);
            subtotal = subtotal.add(cartItem.getSubtotal());

            // Deduct stock
            deductStock(product, cartItem);
            productRepository.save(product);
        }

        // Calculate totals
        BigDecimal shippingCharge = calculateShipping(subtotal);
        BigDecimal tax = subtotal.multiply(new BigDecimal("0.05")); // 5% GST
        BigDecimal totalAmount = subtotal.add(shippingCharge).add(tax);

        order.setOrderItems(orderItems);
        order.setSubtotal(subtotal);
        order.setShippingCharge(shippingCharge);
        order.setTax(tax);
        order.setTotalAmount(totalAmount);
        order.setOrderStatus(OrderStatus.PAYMENT_PENDING);

        Order savedOrder = orderRepository.save(order);

        // Create Stripe Payment Intent
        if ("STRIPE".equals(request.getPaymentMethod())) {
            try {
                long amountInPaise = totalAmount.multiply(new BigDecimal("100")).longValue();

                PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                        .setAmount(amountInPaise)
                        .setCurrency(currency)
                        .putMetadata("orderNumber", savedOrder.getOrderNumber())
                        .putMetadata("orderId", String.valueOf(savedOrder.getId()))
                        .putMetadata("userId", String.valueOf(userId))
                        .setDescription("Crackers World Order - " + savedOrder.getOrderNumber())
                        .setReceiptEmail(user.getEmail())
                        .build();

                PaymentIntent paymentIntent = PaymentIntent.create(params);

                savedOrder.setStripePaymentIntentId(paymentIntent.getId());
                savedOrder.setStripeClientSecret(paymentIntent.getClientSecret());
                orderRepository.save(savedOrder);

                // Clear cart after order creation
                cartItemRepository.deleteByCartId(cart.getId());

                return new PaymentIntentResponse(
                        paymentIntent.getClientSecret(),
                        paymentIntent.getId(),
                        savedOrder.getOrderNumber(),
                        totalAmount,
                        currency.toUpperCase()
                );
            } catch (StripeException e) {
                savedOrder.setOrderStatus(OrderStatus.PAYMENT_FAILED);
                orderRepository.save(savedOrder);
                throw new BadRequestException("Payment initialization failed: " + e.getMessage());
            }
        }

        // COD: directly confirm
        savedOrder.setOrderStatus(OrderStatus.CONFIRMED);
        savedOrder.setPaymentStatus(PaymentStatus.PENDING);
        orderRepository.save(savedOrder);
        cartItemRepository.deleteByCartId(cart.getId());

        return new PaymentIntentResponse(null, null, savedOrder.getOrderNumber(), totalAmount, "INR");
    }

    // ---------------------------------------------------------------
    // Confirm payment after Stripe success
    // ---------------------------------------------------------------
    @Transactional
    public OrderResponse confirmPayment(String paymentIntentId) {
        Order order = orderRepository.findByStripePaymentIntentId(paymentIntentId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found for payment intent"));

        order.setPaymentStatus(PaymentStatus.COMPLETED);
        order.setOrderStatus(OrderStatus.CONFIRMED);
        order.setPaymentDate(LocalDateTime.now());
        order.setEstimatedDelivery(LocalDateTime.now().plusDays(5));
        orderRepository.save(order);

        return toOrderResponse(order);
    }

    // ---------------------------------------------------------------
    // Get user orders
    // ---------------------------------------------------------------
    public Page<OrderResponse> getUserOrders(Long userId, Pageable pageable) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(this::toOrderResponse);
    }

    // ---------------------------------------------------------------
    // Get single order
    // ---------------------------------------------------------------
    public OrderResponse getOrderById(Long userId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (!order.getUser().getId().equals(userId)) {
            throw new BadRequestException("Order does not belong to this user");
        }
        return toOrderResponse(order);
    }

    // ---------------------------------------------------------------
    // Admin: Get all orders
    // ---------------------------------------------------------------
    public Page<OrderResponse> getAllOrders(Pageable pageable) {
        return orderRepository.findAllByOrderByCreatedAtDesc(pageable)
                .map(this::toOrderResponse);
    }

    // ---------------------------------------------------------------
    // Admin: Update order status
    // ---------------------------------------------------------------
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, UpdateOrderStatusRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        order.setOrderStatus(request.getOrderStatus());

        if (request.getTrackingNumber() != null) order.setTrackingNumber(request.getTrackingNumber());
        if (request.getShippingCarrier() != null) order.setShippingCarrier(request.getShippingCarrier());
        if (request.getNotes() != null) order.setNotes(request.getNotes());

        if (request.getOrderStatus() == OrderStatus.SHIPPED) {
            order.setShippedAt(LocalDateTime.now());
            order.setEstimatedDelivery(LocalDateTime.now().plusDays(3));
        } else if (request.getOrderStatus() == OrderStatus.DELIVERED) {
            order.setDeliveredAt(LocalDateTime.now());
        }

        return toOrderResponse(orderRepository.save(order));
    }

    // ---------------------------------------------------------------
    // Admin Dashboard Stats
    // ---------------------------------------------------------------
    public AdminDashboardResponse getDashboardStats() {
        AdminDashboardResponse stats = new AdminDashboardResponse();
        stats.setTotalUsers(userRepository.count());
        stats.setTotalProducts(productRepository.countByActiveTrue());
        stats.setTotalOrders(orderRepository.count());
        stats.setTotalRevenue(orderRepository.getTotalRevenue());
        stats.setPendingOrders(orderRepository.countByOrderStatus(OrderStatus.PENDING));
        stats.setConfirmedOrders(orderRepository.countByOrderStatus(OrderStatus.CONFIRMED));
        stats.setShippedOrders(orderRepository.countByOrderStatus(OrderStatus.SHIPPED));
        stats.setDeliveredOrders(orderRepository.countByOrderStatus(OrderStatus.DELIVERED));

        LocalDateTime startOfDay = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0);
        LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0);

        stats.setOrdersToday(orderRepository.countOrdersFromDate(startOfDay));
        stats.setRevenueToday(orderRepository.getRevenueFromDate(startOfDay));
        stats.setRevenueThisMonth(orderRepository.getRevenueFromDate(startOfMonth));

        return stats;
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------
    private String generateOrderNumber() {
        String date = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        long count = orderRepository.count() + 1;
        return String.format("CW-%s-%04d", date, count);
    }

    private BigDecimal calculateShipping(BigDecimal subtotal) {
        // Free shipping above ₹500
        if (subtotal.compareTo(new BigDecimal("500")) >= 0) return BigDecimal.ZERO;
        return new BigDecimal("50"); // ₹50 shipping
    }

    private void copyAddressToOrder(Order order, Address address) {
        order.setShippingFullName(address.getFullName());
        order.setShippingPhone(address.getPhone());
        order.setShippingAddressLine1(address.getAddressLine1());
        order.setShippingAddressLine2(address.getAddressLine2());
        order.setShippingLandmark(address.getLandmark());
        order.setShippingCity(address.getCity());
        order.setShippingState(address.getState());
        order.setShippingPincode(address.getPincode());
        order.setShippingCountry(address.getCountry());
    }

    private void validateProductStock(Product product, CartItem cartItem) {
        int stock = switch (cartItem.getQuantityType()) {
            case BOX -> product.getStockPerBox();
            case PIECE -> product.getStockPerPiece();
            case PACKET -> product.getStockPerPacket();
        };
        if (stock < cartItem.getQuantity()) {
            throw new BadRequestException("Insufficient stock for: " + product.getProductName());
        }
    }

    private void deductStock(Product product, CartItem cartItem) {
        switch (cartItem.getQuantityType()) {
            case BOX -> product.setStockPerBox(product.getStockPerBox() - cartItem.getQuantity());
            case PIECE -> product.setStockPerPiece(product.getStockPerPiece() - cartItem.getQuantity());
            case PACKET -> product.setStockPerPacket(product.getStockPerPacket() - cartItem.getQuantity());
        }
    }

    private OrderResponse toOrderResponse(Order order) {
        OrderResponse response = new OrderResponse();
        response.setId(order.getId());
        response.setOrderNumber(order.getOrderNumber());
        response.setShippingFullName(order.getShippingFullName());
        response.setShippingPhone(order.getShippingPhone());
        response.setShippingAddressLine1(order.getShippingAddressLine1());
        response.setShippingAddressLine2(order.getShippingAddressLine2());
        response.setShippingCity(order.getShippingCity());
        response.setShippingState(order.getShippingState());
        response.setShippingPincode(order.getShippingPincode());
        response.setShippingCountry(order.getShippingCountry());
        response.setSubtotal(order.getSubtotal());
        response.setShippingCharge(order.getShippingCharge());
        response.setDiscount(order.getDiscount());
        response.setTax(order.getTax());
        response.setTotalAmount(order.getTotalAmount());
        response.setOrderStatus(order.getOrderStatus());
        response.setPaymentStatus(order.getPaymentStatus());
        response.setPaymentMethod(order.getPaymentMethod());
        response.setPaymentDate(order.getPaymentDate());
        response.setTrackingNumber(order.getTrackingNumber());
        response.setShippingCarrier(order.getShippingCarrier());
        response.setShippedAt(order.getShippedAt());
        response.setDeliveredAt(order.getDeliveredAt());
        response.setEstimatedDelivery(order.getEstimatedDelivery());
        response.setNotes(order.getNotes());
        response.setCreatedAt(order.getCreatedAt());

        List<OrderResponse.OrderItemResponse> itemResponses = order.getOrderItems().stream()
                .map(item -> {
                    OrderResponse.OrderItemResponse ir = new OrderResponse.OrderItemResponse();
                    ir.setId(item.getId());
                    ir.setProductId(item.getProduct().getId());
                    ir.setProductName(item.getProductName());
                    ir.setProductImage(item.getProductImage());
                    ir.setQuantity(item.getQuantity());
                    ir.setQuantityType(item.getQuantityType());
                    ir.setUnitPrice(item.getUnitPrice());
                    ir.setSubtotal(item.getSubtotal());
                    return ir;
                }).collect(Collectors.toList());

        response.setItems(itemResponses);
        return response;
    }
}
