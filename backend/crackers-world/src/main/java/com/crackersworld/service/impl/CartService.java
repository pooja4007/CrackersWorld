package com.crackersworld.service.impl;

import com.crackersworld.dto.CartItemRequest;
import com.crackersworld.dto.CartItemResponse;
import com.crackersworld.dto.CartResponse;
import com.crackersworld.dto.MergeCartRequest;
import com.crackersworld.entity.Cart;
import com.crackersworld.entity.CartItem;
import com.crackersworld.entity.Product;
import com.crackersworld.entity.User;
import com.crackersworld.enums.QuantityType;
import com.crackersworld.exception.BadRequestException;
import com.crackersworld.exception.ResourceNotFoundException;
import com.crackersworld.repository.CartItemRepository;
import com.crackersworld.repository.CartRepository;
import com.crackersworld.repository.ProductRepository;
import com.crackersworld.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    // ---------------------------------------------------------------
    // Get or create a cart for the logged-in user
    // ---------------------------------------------------------------
    @Transactional
    public CartResponse getCartForUser(Long userId) {
        Cart cart = getOrCreateCartForUser(userId);
        return toCartResponse(cart);
    }

    // ---------------------------------------------------------------
    // Add item to cart (logged-in user)
    // ---------------------------------------------------------------
    @Transactional
    public CartResponse addItem(Long userId, CartItemRequest request) {
        Cart cart = getOrCreateCartForUser(userId);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        BigDecimal unitPrice = getPriceForQuantityType(product, request.getQuantityType());
        validateStock(product, request.getQuantityType(), request.getQuantity());

        Optional<CartItem> existing = cartItemRepository.findByCartIdAndProductIdAndQuantityType(
                cart.getId(), product.getId(), request.getQuantityType());

        if (existing.isPresent()) {
            CartItem item = existing.get();
            item.setQuantity(item.getQuantity() + request.getQuantity());
            cartItemRepository.save(item);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .quantityType(request.getQuantityType())
                    .unitPrice(unitPrice)
                    .build();
            cartItemRepository.save(item);
        }

        return toCartResponse(cartRepository.findById(cart.getId()).orElseThrow());
    }

    // ---------------------------------------------------------------
    // Update quantity
    // ---------------------------------------------------------------
    @Transactional
    public CartResponse updateItem(Long userId, Long cartItemId, Integer quantity) {
        Cart cart = getOrCreateCartForUser(userId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart item does not belong to this user");
        }

        if (quantity <= 0) {
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(quantity);
            cartItemRepository.save(item);
        }

        return toCartResponse(cartRepository.findById(cart.getId()).orElseThrow());
    }

    // ---------------------------------------------------------------
    // Remove item
    // ---------------------------------------------------------------
    @Transactional
    public CartResponse removeItem(Long userId, Long cartItemId) {
        Cart cart = getOrCreateCartForUser(userId);
        CartItem item = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (!item.getCart().getId().equals(cart.getId())) {
            throw new BadRequestException("Cart item does not belong to this user");
        }

        cartItemRepository.delete(item);
        return toCartResponse(cartRepository.findById(cart.getId()).orElseThrow());
    }

    // ---------------------------------------------------------------
    // Clear cart
    // ---------------------------------------------------------------
    @Transactional
    public void clearCart(Long userId) {
        cartRepository.findByUserId(userId).ifPresent(cart -> {
            cartItemRepository.deleteByCartId(cart.getId());
        });
    }

    // ---------------------------------------------------------------
    // MERGE GUEST CART → DATABASE CART (called on login)
    // This is the key feature: guest items from localStorage get merged
    // ---------------------------------------------------------------
    @Transactional
    public CartResponse mergeGuestCart(Long userId, MergeCartRequest mergeRequest) {
        Cart dbCart = getOrCreateCartForUser(userId);

        if (mergeRequest.getItems() == null || mergeRequest.getItems().isEmpty()) {
            return toCartResponse(dbCart);
        }

        for (MergeCartRequest.GuestCartItem guestItem : mergeRequest.getItems()) {
            Product product = productRepository.findById(guestItem.getProductId()).orElse(null);
            if (product == null || !product.isActive()) continue;

            BigDecimal unitPrice = getPriceForQuantityType(product, guestItem.getQuantityType());

            Optional<CartItem> existingItem = cartItemRepository.findByCartIdAndProductIdAndQuantityType(
                    dbCart.getId(), product.getId(), guestItem.getQuantityType());

            if (existingItem.isPresent()) {
                // Merge: add guest quantity to existing db quantity
                CartItem item = existingItem.get();
                item.setQuantity(item.getQuantity() + guestItem.getQuantity());
                item.setUnitPrice(unitPrice); // Refresh price
                cartItemRepository.save(item);
            } else {
                CartItem newItem = CartItem.builder()
                        .cart(dbCart)
                        .product(product)
                        .quantity(guestItem.getQuantity())
                        .quantityType(guestItem.getQuantityType())
                        .unitPrice(unitPrice)
                        .build();
                cartItemRepository.save(newItem);
            }
        }

        return toCartResponse(cartRepository.findById(dbCart.getId()).orElseThrow());
    }

    // ---------------------------------------------------------------
    // Helper: get price for quantity type
    // ---------------------------------------------------------------
    public BigDecimal getPriceForQuantityType(Product product, QuantityType type) {
        return switch (type) {
            case BOX -> {
                if (product.getPricePerBox() == null)
                    throw new BadRequestException("This product is not available per BOX");
                yield product.getPricePerBox();
            }
            case PIECE -> {
                if (product.getPricePerPiece() == null)
                    throw new BadRequestException("This product is not available per PIECE");
                yield product.getPricePerPiece();
            }
            case PACKET -> {
                if (product.getPricePerPacket() == null)
                    throw new BadRequestException("This product is not available per PACKET");
                yield product.getPricePerPacket();
            }
        };
    }

    // ---------------------------------------------------------------
    // Helper: validate stock
    // ---------------------------------------------------------------
    private void validateStock(Product product, QuantityType type, int requestedQty) {
        int stock = switch (type) {
            case BOX -> product.getStockPerBox();
            case PIECE -> product.getStockPerPiece();
            case PACKET -> product.getStockPerPacket();
        };
        if (stock < requestedQty) {
            throw new BadRequestException("Insufficient stock. Available: " + stock);
        }
    }

    // ---------------------------------------------------------------
    // Helper: get or create cart
    // ---------------------------------------------------------------
    private Cart getOrCreateCartForUser(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            Cart newCart = Cart.builder().user(user).build();
            return cartRepository.save(newCart);
        });
    }

    // ---------------------------------------------------------------
    // Helper: map Cart → CartResponse
    // ---------------------------------------------------------------
    private CartResponse toCartResponse(Cart cart) {
        CartResponse response = new CartResponse();
        response.setCartId(cart.getId());

        List<CartItemResponse> itemResponses = cartItemRepository.findByCartId(cart.getId()).stream()
                .map(this::toCartItemResponse)
                .collect(Collectors.toList());

        response.setItems(itemResponses);
        response.setTotalItems(itemResponses.stream().mapToInt(CartItemResponse::getQuantity).sum());
        response.setTotalPrice(itemResponses.stream()
                .map(CartItemResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add));

        return response;
    }

    private CartItemResponse toCartItemResponse(CartItem item) {
        CartItemResponse r = new CartItemResponse();
        r.setId(item.getId());
        r.setProductId(item.getProduct().getId());
        r.setProductName(item.getProduct().getProductName());
        r.setProductImage(item.getProduct().getImageUrl());
        r.setQuantity(item.getQuantity());
        r.setQuantityType(item.getQuantityType());
        r.setUnitPrice(item.getUnitPrice());
        r.setSubtotal(item.getSubtotal());
        return r;
    }
}
