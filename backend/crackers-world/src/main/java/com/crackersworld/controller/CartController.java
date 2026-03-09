package com.crackersworld.controller;

import com.crackersworld.dto.ApiResponse;
import com.crackersworld.dto.CartItemRequest;
import com.crackersworld.dto.CartResponse;
import com.crackersworld.dto.MergeCartRequest;
import com.crackersworld.security.UserDetailsImpl;
import com.crackersworld.service.impl.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        return ResponseEntity.ok(ApiResponse.success(cartService.getCartForUser(userDetails.getId())));
    }

    @PostMapping("/add")
    public ResponseEntity<ApiResponse<CartResponse>> addItem(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @Valid @RequestBody CartItemRequest request) {
        return ResponseEntity.ok(ApiResponse.success(
                cartService.addItem(userDetails.getId(), request), "Item added to cart"));
    }

    @PutMapping("/update/{cartItemId}")
    public ResponseEntity<ApiResponse<CartResponse>> updateItem(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long cartItemId,
            @RequestParam Integer quantity) {
        return ResponseEntity.ok(ApiResponse.success(
                cartService.updateItem(userDetails.getId(), cartItemId, quantity)));
    }

    @DeleteMapping("/remove/{cartItemId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeItem(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @PathVariable Long cartItemId) {
        return ResponseEntity.ok(ApiResponse.success(
                cartService.removeItem(userDetails.getId(), cartItemId), "Item removed"));
    }

    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart(
            @AuthenticationPrincipal UserDetailsImpl userDetails) {
        cartService.clearCart(userDetails.getId());
        return ResponseEntity.ok(ApiResponse.success(null, "Cart cleared"));
    }

    /**
     * Called right after user logs in.
     * Frontend sends guest cart items from localStorage.
     * Backend merges them into the user's database cart.
     */
    @PostMapping("/merge")
    public ResponseEntity<ApiResponse<CartResponse>> mergeGuestCart(
            @AuthenticationPrincipal UserDetailsImpl userDetails,
            @RequestBody MergeCartRequest mergeRequest) {
        CartResponse merged = cartService.mergeGuestCart(userDetails.getId(), mergeRequest);
        return ResponseEntity.ok(ApiResponse.success(merged, "Cart merged successfully"));
    }
}
