package com.crackersworld.repository;

import com.crackersworld.entity.CartItem;
import com.crackersworld.enums.QuantityType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByCartId(Long cartId);
    Optional<CartItem> findByCartIdAndProductIdAndQuantityType(Long cartId, Long productId, QuantityType quantityType);
    void deleteByCartId(Long cartId);
}