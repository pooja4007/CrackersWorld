package com.crackersworld.controller;

import com.crackersworld.service.impl.OrderService;
import com.stripe.exception.SignatureVerificationException;
import com.stripe.model.Event;
import com.stripe.model.PaymentIntent;
import com.stripe.net.Webhook;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);

    private final OrderService orderService;

    @Value("${stripe.webhook.secret}")
    private String webhookSecret;

    /**
     * Stripe calls this endpoint after payment events.
     * No JWT auth - Stripe verifies via webhook signature.
     */
    @PostMapping("/webhook")
    public ResponseEntity<String> handleStripeWebhook(
            @RequestBody String payload,
            @RequestHeader("Stripe-Signature") String sigHeader) {

        Event event;
        try {
            event = Webhook.constructEvent(payload, sigHeader, webhookSecret);
        } catch (SignatureVerificationException e) {
            logger.error("Webhook signature verification failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body("Invalid signature");
        }

        switch (event.getType()) {
            case "payment_intent.succeeded" -> {
                PaymentIntent paymentIntent = (PaymentIntent) event.getDataObjectDeserializer()
                        .getObject().orElse(null);
                if (paymentIntent != null) {
                    logger.info("Payment succeeded: {}", paymentIntent.getId());
                    orderService.confirmPayment(paymentIntent.getId());
                }
            }
            case "payment_intent.payment_failed" -> {
                logger.warn("Payment failed for intent: {}", event.getId());
                // You can handle failures here (notify user, restore stock, etc.)
            }
            default -> logger.info("Unhandled Stripe event: {}", event.getType());
        }

        return ResponseEntity.ok("Received");
    }
}
