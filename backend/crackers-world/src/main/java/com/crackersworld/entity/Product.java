package com.crackersworld.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@EntityListeners(AuditingEntityListener.class)
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String productName;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private String imageUrl;

    // Optional: multiple product images
    @ElementCollection
    @CollectionTable(name = "product_images", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "image_url")
    private List<String> additionalImages = new ArrayList<>();

    @Column(nullable = false)
    private String category;

    private String brand;

    // ---- Pricing per quantity type ----
    // Price per BOX
    @Column(precision = 10, scale = 2)
    private BigDecimal pricePerBox;

    @Column(nullable = false)
    private Integer stockPerBox = 0;

    // Price per PIECE
    @Column(precision = 10, scale = 2)
    private BigDecimal pricePerPiece;

    @Column(nullable = false)
    private Integer stockPerPiece = 0;

    // Price per PACKET
    @Column(precision = 10, scale = 2)
    private BigDecimal pricePerPacket;

    @Column(nullable = false)
    private Integer stockPerPacket = 0;

    // ---- MRP and Discount ----
    @Column(precision = 10, scale = 2)
    private BigDecimal mrpPerBox;

    @Column(precision = 10, scale = 2)
    private BigDecimal mrpPerPiece;

    @Column(precision = 10, scale = 2)
    private BigDecimal mrpPerPacket;

    // Convenience fields about quantity contents
    private Integer piecesPerBox;
    private Integer piecesPerPacket;

    @Column(nullable = false)
    private boolean active = true;

    @Column(nullable = false)
    private boolean featured = false;

    private Double averageRating = 0.0;
    private Integer reviewCount = 0;

    @CreatedDate
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    private LocalDateTime updatedAt;
}